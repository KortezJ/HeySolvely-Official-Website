import { createClient, type User } from '@supabase/supabase-js'
import Stripe from 'stripe'
import { billingPlans, type BillingPlanId } from '../src/lib/billingPlans.ts'

type Environment = Record<string, string | undefined>
type BillingRoute = 'checkout' | 'billing-portal' | 'pass-status' | 'stripe-webhook'
type Pass = { tier: 'pro'; status: 'active'; plan: BillingPlanId } | null

const noStore = { 'Cache-Control': 'no-store' }
const desktopCors = {
  ...noStore,
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Authorization',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
}
const subscriptionStatuses = new Set(['active', 'trialing', 'incomplete', 'past_due', 'unpaid', 'paused'])

function getBillingContext(env: Environment) {
  const supabaseUrl = env.SUPABASE_URL || env.VITE_SUPABASE_URL
  // Billing only needs Supabase to validate the bearer token. Customer and
  // pass state live in Stripe, so the server does not need an Auth admin key.
  const supabaseKey = env.SUPABASE_PUBLISHABLE_KEY
    || env.VITE_SUPABASE_PUBLISHABLE_KEY
    || env.VITE_SUPABASE_ANON_KEY
    || env.SUPABASE_SECRET_KEY
    || env.SUPABASE_SERVICE_ROLE_KEY
  const stripeKey = env.STRIPE_SECRET_KEY
  const webhookSecret = env.STRIPE_WEBHOOK_SECRET
  const live = env.STRIPE_BILLING_MODE === 'live'
  if (!supabaseUrl || !supabaseKey || !stripeKey || !webhookSecret) return null
  if (!new RegExp(`^(rk|sk)_${live ? 'live' : 'test'}_`).test(stripeKey)) return null
  // Test credentials must never create production checkout sessions, even if
  // a project environment variable is accidentally set to allow them.
  if (env.VERCEL_ENV === 'production' && !live) return null

  return {
    supabaseUrl,
    supabaseKey,
    supabase: createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    }),
    stripe: new Stripe(stripeKey, {
      httpClient: Stripe.createFetchHttpClient(),
      maxNetworkRetries: 2,
    }),
    priceIds: {
      monthly: env.STRIPE_MONTHLY_PRICE_ID || env.STRIPE_PRICE_MONTHLY,
      quarterly: env.STRIPE_QUARTERLY_PRICE_ID || env.STRIPE_PRICE_QUARTERLY,
      annual: env.STRIPE_ANNUAL_PRICE_ID || env.STRIPE_PRICE_ANNUAL,
    },
    live,
    webhookSecret,
    appUrl: env.APP_BASE_URL,
  }
}

type BillingContext = NonNullable<ReturnType<typeof getBillingContext>>

function objectId(value: string | { id: string } | null | undefined) {
  return typeof value === 'string' ? value : value?.id
}

async function getUser(request: Request, context: BillingContext) {
  const token = request.headers.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  if (!token) return null
  const { data, error } = await context.supabase.auth.getUser(token)
  if (error && error.status !== 400 && error.status !== 401 && error.status !== 403) throw error
  return error || !data.user ? null : { user: data.user, token }
}

async function getCustomer(context: BillingContext, user: User) {
  const matches = context.stripe.customers.search({
    query: `metadata['solvely_user_id']:'${user.id}'`,
    limit: 10,
  })
  for await (const customer of matches) {
    if (!customer.deleted && customer.livemode === context.live && customer.metadata.solvely_user_id === user.id) {
      return customer
    }
  }

  // The email fallback also finds customers created before metadata search was
  // enabled, while the metadata check prevents account crossover.
  if (user.email) {
    const customers = context.stripe.customers.list({ email: user.email, limit: 100 })
    for await (const customer of customers) {
      if (!customer.deleted && customer.livemode === context.live && customer.metadata.solvely_user_id === user.id) {
        return customer
      }
    }
  }
  return null
}

async function getPass(context: BillingContext, customerId: string, userId: string): Promise<Pass> {
  const allowedPrices = Object.values(context.priceIds).filter(Boolean)
  const subscriptions = context.stripe.subscriptions.list({
    customer: customerId,
    status: 'active',
    expand: ['data.latest_invoice'],
  })
  for await (const subscription of subscriptions) {
    const invoice = subscription.latest_invoice
    if (subscription.metadata.solvely_user_id !== userId
      || subscription.metadata.solvely_billing_review === 'true'
      || typeof invoice !== 'object' || invoice?.status !== 'paid') continue
    const paidPlan = subscription.items.data
      .map((item) => ({
        plan: (Object.entries(context.priceIds).find(([, id]) => id === item.price.id)?.[0] || null) as BillingPlanId | null,
        currentPeriodEnd: item.current_period_end,
      }))
      .find((item) => item.plan && allowedPrices.includes(context.priceIds[item.plan]!)
        && item.currentPeriodEnd * 1000 > Date.now())
    if (paidPlan?.plan) return { tier: 'pro', status: 'active', plan: paidPlan.plan }
  }
  return null
}

async function hasActiveTestProGrant(context: BillingContext, userId: string, accessToken: string) {
  // This table is readable only by the authenticated owner. It has no client
  // write policies, so only an operator can issue or revoke a test grant.
  const client = createClient(context.supabaseUrl, context.supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  })
  const { data, error } = await client
    .from('pro_test_access_grants')
    .select('expires_at')
    .eq('user_id', userId)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle()
  if (error) throw error
  return Boolean(data)
}

async function startCheckout(request: Request, context: BillingContext, user: User) {
  const body: unknown = await request.json().catch(() => null)
  const plan = body && typeof body === 'object' && 'plan' in body ? body.plan : null
  if (typeof plan !== 'string' || !Object.hasOwn(billingPlans, plan)) {
    return Response.json({ error: 'Choose an available subscription plan.' }, { status: 400, headers: noStore })
  }

  const planId = plan as BillingPlanId
  const priceId = context.priceIds[planId]
  if (!priceId || !context.appUrl) {
    return Response.json({ error: 'Checkout is temporarily unavailable.' }, { status: 503, headers: noStore })
  }
  const returnUrl = new URL('/pricing', context.appUrl)
  if (returnUrl.protocol !== 'https:' && (context.live || !['localhost', '127.0.0.1'].includes(returnUrl.hostname))) {
    throw new Error('Invalid Checkout return URL')
  }

  const expected = billingPlans[planId]
  const price = await context.stripe.prices.retrieve(priceId)
  if (!price.active || price.livemode !== context.live || price.currency !== 'usd' ||
    price.unit_amount !== expected.price || price.recurring?.interval !== expected.interval ||
    price.recurring.interval_count !== expected.intervalCount) {
    throw new Error('Stripe price does not match the selected Solvely plan')
  }

  let customer = await getCustomer(context, user)
  if (!customer) {
    customer = await context.stripe.customers.create(
      {
        ...(user.email ? { email: user.email } : {}),
        metadata: { solvely_user_id: user.id },
      },
      { idempotencyKey: `solvely-customer-${user.id}` },
    )
  }

  const subscriptions = context.stripe.subscriptions.list({ customer: customer.id, status: 'all' })
  for await (const subscription of subscriptions) {
    if (subscriptionStatuses.has(subscription.status)) {
      return Response.json({ error: 'This account already has a subscription or a payment in progress.' }, { status: 409, headers: noStore })
    }
  }

  const checkout = await context.stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: customer.id,
    line_items: [{ price: priceId, quantity: 1 }],
    client_reference_id: user.id,
    // Managed Payments requires product tax codes on this Stripe account.
    // Keep it off until Stripe Tax/merchant-of-record configuration is
    // intentionally completed for Solvely.
    managed_payments: { enabled: false },
    subscription_data: {
      billing_mode: { type: 'flexible' },
      metadata: { solvely_user_id: user.id },
    },
    integration_identifier: 'solvely_checkout_ydhkprtw',
    success_url: `${returnUrl.href}?checkout=returned`,
    cancel_url: returnUrl.href,
  }, { idempotencyKey: `solvely-checkout-${user.id}-${priceId}-${Math.floor(Date.now() / 60_000)}` })

  if (!checkout.url) throw new Error('Stripe returned no Checkout URL')
  return Response.json({ url: checkout.url }, { headers: noStore })
}

async function openBillingPortal(context: BillingContext, user: User) {
  if (!context.appUrl) {
    return Response.json({ error: 'Billing management is temporarily unavailable.' }, { status: 503, headers: noStore })
  }
  const customer = await getCustomer(context, user)
  if (!customer) {
    return Response.json({ error: 'No billing account was found. Choose a plan to start a subscription.' }, { status: 404, headers: noStore })
  }

  const returnUrl = new URL('/pricing', context.appUrl)
  if (returnUrl.protocol !== 'https:' && (context.live || !['localhost', '127.0.0.1'].includes(returnUrl.hostname))) {
    throw new Error('Invalid billing portal return URL')
  }
  const portal = await context.stripe.billingPortal.sessions.create({
    customer: customer.id,
    return_url: returnUrl.href,
  })
  return Response.json({ url: portal.url }, { headers: noStore })
}

async function reconcileSubscription(context: BillingContext, subscriptionId: string, holdForReview: boolean) {
  const subscription = await context.stripe.subscriptions.retrieve(subscriptionId)
  const userId = subscription.metadata.solvely_user_id
  const customerId = objectId(subscription.customer)
  if (!userId || !customerId) return

  const customer = await context.stripe.customers.retrieve(customerId)
  if (customer.deleted || customer.livemode !== context.live || customer.metadata.solvely_user_id !== userId) return

  if (holdForReview) {
    await context.stripe.subscriptions.update(subscriptionId, { metadata: { solvely_billing_review: 'true' } })
  }
}

async function handleWebhook(request: Request, context: BillingContext) {
  const signature = request.headers.get('Stripe-Signature')
  if (!signature) return new Response(null, { status: 400 })

  let event: Stripe.Event
  try {
    event = context.stripe.webhooks.constructEvent(await request.text(), signature, context.webhookSecret)
  } catch {
    return new Response(null, { status: 400 })
  }
  if (event.livemode !== context.live) return new Response(null, { status: 400 })

  let subscriptionId: string | undefined
  let reviewChargeId: string | undefined
  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded':
    case 'checkout.session.async_payment_failed':
      subscriptionId = objectId(event.data.object.subscription)
      break
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted':
      subscriptionId = event.data.object.id
      break
    case 'invoice.paid':
    case 'invoice.payment_failed':
      subscriptionId = objectId(event.data.object.parent?.subscription_details?.subscription)
        || objectId((event.data.object as Stripe.Invoice & { subscription?: string | { id: string } }).subscription)
      break
    case 'charge.refunded':
      if (event.data.object.refunded) reviewChargeId = event.data.object.id
      break
    case 'charge.dispute.created':
    case 'radar.early_fraud_warning.created':
      reviewChargeId = objectId(event.data.object.charge)
      break
  }

  if (reviewChargeId) {
    const charge = await context.stripe.charges.retrieve(reviewChargeId)
    const intent = objectId(charge.payment_intent)
    if (intent) {
      const payments = context.stripe.invoicePayments.list({
        payment: { type: 'payment_intent', payment_intent: intent },
        expand: ['data.invoice'],
      })
      for await (const payment of payments) {
        const invoice = payment.invoice
        if (!invoice || typeof invoice !== 'object' || !('parent' in invoice)) continue
        const id = objectId(invoice.parent?.subscription_details?.subscription)
        if (id) await reconcileSubscription(context, id, true)
      }
    }
  }

  if (subscriptionId) await reconcileSubscription(context, subscriptionId, false)
  return new Response(null, { status: 204 })
}

export async function handleBilling(route: BillingRoute, request: Request, env: Environment = process.env) {
  const headers = route === 'pass-status' ? desktopCors : noStore
  const method = route === 'pass-status' ? 'GET' : 'POST'
  if (route === 'pass-status' && request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
  if (request.method !== method) return new Response(null, { status: 405, headers: { ...headers, Allow: method } })

  try {
    const context = getBillingContext(env)
    if (!context) return Response.json({ error: 'Billing is temporarily unavailable.' }, { status: 503, headers })
    if (route === 'stripe-webhook') return await handleWebhook(request, context)

    const account = await getUser(request, context)
    if (!account) return Response.json({ error: 'Sign in to continue.' }, { status: 401, headers })
    const { user, token } = account
    if (route === 'checkout') return await startCheckout(request, context, user)
    if (route === 'billing-portal') return await openBillingPortal(context, user)

    if (await hasActiveTestProGrant(context, user.id, token)) {
      return Response.json({ pass: { tier: 'pro', status: 'active', plan: 'monthly' } }, { headers })
    }

    const customer = await getCustomer(context, user)
    const pass = customer ? await getPass(context, customer.id, user.id) : null
    return Response.json({ pass }, { headers })
  } catch (error) {
    console.error(`Billing ${route} failed`, error instanceof Error ? error.name : 'Unknown error')
    return Response.json({ error: 'Billing is temporarily unavailable. Try again shortly.' }, { status: 500, headers })
  }
}

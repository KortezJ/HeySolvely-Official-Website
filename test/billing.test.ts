import assert from 'node:assert/strict'
import { test } from 'node:test'
import Stripe from 'stripe'
import { handleBilling } from '../server/billing.ts'

const env = {
  SUPABASE_URL: 'https://supabase.example',
  SUPABASE_SECRET_KEY: 'supabase-test-placeholder',
  STRIPE_SECRET_KEY: 'sk_test_fixture',
  STRIPE_WEBHOOK_SECRET: 'whsec_fixture',
  STRIPE_MONTHLY_PRICE_ID: 'price_monthly',
  STRIPE_QUARTERLY_PRICE_ID: 'price_quarterly',
  STRIPE_ANNUAL_PRICE_ID: 'price_annual',
  APP_BASE_URL: 'https://solvely.example',
}
const userId = 'ba2cbb66-7b04-4b7a-8a43-b6d6f1ee0001'
const customerId = 'cus_fixture'
const headers = { Authorization: 'Bearer test-access-token', 'Content-Type': 'application/json' }
const user = { id: userId, email: 'student@example.com', app_metadata: {} }
const customer = { id: customerId, livemode: false, metadata: { solvely_user_id: userId } }

function stripeList(data: unknown[]) {
  return Response.json({ object: 'list', data, has_more: false })
}

function checkoutRequest(plan: string) {
  return new Request('http://localhost/api/checkout', {
    method: 'POST',
    headers,
    body: JSON.stringify({ plan }),
  })
}

test('annual checkout uses the server price and binds it to the signed-in user', async (t) => {
  let checkoutForm = new URLSearchParams()
  t.mock.method(globalThis, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input)
    switch (url.pathname) {
      case '/auth/v1/user':
        assert.equal(new Headers(init?.headers).get('Authorization'), headers.Authorization)
        return Response.json(user)
      case '/v1/customers/search':
        return stripeList([customer])
      case '/v1/prices/price_annual':
        return Response.json({ active: true, livemode: false, currency: 'usd', unit_amount: 17999, recurring: { interval: 'year', interval_count: 1 } })
      case `/v1/customers/${customerId}`:
        return Response.json(customer)
      case '/v1/subscriptions':
        return stripeList([])
      case '/v1/checkout/sessions':
        checkoutForm = new URLSearchParams(String(init?.body))
        return Response.json({ url: 'https://checkout.stripe.com/c/pay/cs_test_fixture' })
      default:
        throw new Error(`Unexpected URL ${url.href}`)
    }
  })

  const response = await handleBilling('checkout', checkoutRequest('annual'), env)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { url: 'https://checkout.stripe.com/c/pay/cs_test_fixture' })
  assert.equal(checkoutForm.get('mode'), 'subscription')
  assert.equal(checkoutForm.get('line_items[0][price]'), 'price_annual')
  assert.equal(checkoutForm.get('customer'), customerId)
  assert.equal(checkoutForm.get('client_reference_id'), userId)
  assert.equal(checkoutForm.get('managed_payments[enabled]'), 'false')
  assert.equal(checkoutForm.get('subscription_data[metadata][solvely_user_id]'), userId)
  assert.equal(checkoutForm.get('success_url'), 'https://solvely.example/pricing?checkout=returned')
})

test('desktop access requires an active subscription with a paid invoice', async (t) => {
  let invoiceStatus = 'open'
  t.mock.method(globalThis, 'fetch', async (input: RequestInfo | URL) => {
    const url = new URL(input instanceof Request ? input.url : input)
    switch (url.pathname) {
      case '/auth/v1/user': return Response.json(user)
      case '/rest/v1/pro_test_access_grants': return Response.json(null)
      case '/v1/customers/search': return stripeList([customer])
      case `/v1/customers/${customerId}`: return Response.json(customer)
      case '/v1/subscriptions':
        return stripeList([{
          metadata: { solvely_user_id: userId },
          latest_invoice: { status: invoiceStatus },
          items: { data: [{ price: { id: 'price_monthly' }, current_period_end: Math.floor(Date.now() / 1000) + 3600 }] },
        }])
      default: throw new Error(`Unexpected URL ${url.href}`)
    }
  })
  const passStatus = () => handleBilling('pass-status', new Request('http://localhost/api/pass-status', { headers }), env)
  assert.deepEqual(await (await passStatus()).json(), { pass: null })
  invoiceStatus = 'paid'
  assert.deepEqual(await (await passStatus()).json(), { pass: { tier: 'pro', status: 'active', plan: 'monthly' } })
})

test('billing portal session is scoped to the signed-in account and returns to pricing', async (t) => {
  let portalForm = new URLSearchParams()
  t.mock.method(globalThis, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input)
    switch (url.pathname) {
      case '/auth/v1/user': return Response.json(user)
      case '/v1/customers/search': return stripeList([customer])
      case '/v1/billing_portal/sessions':
        portalForm = new URLSearchParams(String(init?.body))
        return Response.json({ url: 'https://billing.stripe.com/p/session/test_fixture' })
      default: throw new Error(`Unexpected URL ${url.href}`)
    }
  })
  const response = await handleBilling('billing-portal', new Request('http://localhost/api/billing-portal', {
    method: 'POST',
    headers,
  }), env)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { url: 'https://billing.stripe.com/p/session/test_fixture' })
  assert.equal(portalForm.get('customer'), customerId)
  assert.equal(portalForm.get('return_url'), 'https://solvely.example/pricing')
})

test('checkout requires authentication and the webhook requires a valid signature', async () => {
  const unauthorized = await handleBilling('checkout', new Request('http://localhost/api/checkout', { method: 'POST' }), env)
  assert.equal(unauthorized.status, 401)

  const body = JSON.stringify({ id: 'evt_fixture', type: 'test.event', livemode: false, object: 'event' })
  const signature = new Stripe(env.STRIPE_SECRET_KEY).webhooks.generateTestHeaderString({
    payload: body,
    secret: env.STRIPE_WEBHOOK_SECRET,
  })
  const webhook = (stripeSignature: string) => handleBilling('stripe-webhook', new Request('http://localhost/api/stripe-webhook', {
    method: 'POST',
    headers: { 'Stripe-Signature': stripeSignature },
    body,
  }), env)
  assert.equal((await webhook(signature)).status, 204)
  assert.equal((await webhook('invalid')).status, 400)
})

test('a signed renewal webhook reconciles access to the verified Solvely account', async (t) => {
  t.mock.method(globalThis, 'fetch', async (input: RequestInfo | URL, _init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input)
    switch (url.pathname) {
      case '/v1/subscriptions/sub_fixture':
        return Response.json({ customer: customerId, metadata: { solvely_user_id: userId } })
      case `/v1/customers/${customerId}`:
        return Response.json(customer)
      default:
        throw new Error(`Unexpected URL ${url.href}`)
    }
  })

  const body = JSON.stringify({
    id: 'evt_renewed',
    object: 'event',
    type: 'invoice.paid',
    livemode: false,
    data: { object: { parent: { subscription_details: { subscription: 'sub_fixture' } } } },
  })
  const signature = new Stripe(env.STRIPE_SECRET_KEY).webhooks.generateTestHeaderString({
    payload: body,
    secret: env.STRIPE_WEBHOOK_SECRET,
  })
  const result = await handleBilling('stripe-webhook', new Request('http://localhost/api/stripe-webhook', {
    method: 'POST',
    headers: { 'Stripe-Signature': signature },
    body,
  }), env)
  assert.equal(result.status, 204)
})

test('production never permits checkout with Stripe test credentials', async () => {
  const response = await handleBilling('checkout', checkoutRequest('annual'), {
    ...env,
    VERCEL_ENV: 'production',
    STRIPE_ALLOW_TEST_MODE_IN_PRODUCTION: 'true',
  })
  assert.equal(response.status, 503)
})

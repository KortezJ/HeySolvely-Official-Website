import { useState } from 'react'
import { billingPlans, type BillingPlanId } from '../lib/billingPlans'
import { BrushRevealWord } from './BrushRevealWord'
import './PricingContent.css'

const billingOptions = [
  { value: 'monthly', label: 'Bill Monthly' },
  { value: 'annual', label: 'Bill Yearly' },
] as const
type BillingOption = typeof billingOptions[number]['value']
const includedFeatures = [
  'Homework help for math, science, coding, and more',
  'On-screen help with notes, research, and other material',
  'Step-by-step explanations that show the work',
  'Real-time lecture transcription and organized notes',
]
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const formatPrice = (cents: number) => dollars.format(cents / 100)

export function PricingContent({ accessToken, onSignIn }: { accessToken?: string; onSignIn: () => void }) {
  const [billing, setBilling] = useState<BillingOption>('monthly')
  const [pendingPlan, setPendingPlan] = useState<BillingPlanId | null>(null)
  const [portalPending, setPortalPending] = useState(false)
  const [portalError, setPortalError] = useState('')
  const [checkoutError, setCheckoutError] = useState<{ plan: BillingPlanId; message: string } | null>(null)
  const returnedFromCheckout = new URLSearchParams(window.location.search).get('checkout') === 'returned'
  const plans = [
    { id: billing, flexible: true, featured: billing === 'annual' },
    { id: 'quarterly', flexible: false, featured: false },
  ] as const

  async function subscribe(plan: BillingPlanId) {
    if (pendingPlan) return
    setCheckoutError(null)
    if (!accessToken) {
      setCheckoutError({ plan, message: 'Sign in, then select Subscribe again to open checkout.' })
      onSignIn()
      return
    }

    setPendingPlan(plan)
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const result = await response.json()
      if (!response.ok) {
        setCheckoutError({ plan, message: result.error || 'Checkout is temporarily unavailable.' })
        if (response.status === 401) onSignIn()
        return
      }

      const url = new URL(result.url)
      if (url.origin !== 'https://checkout.stripe.com') throw new Error('Unexpected checkout destination')
      window.location.assign(url)
    } catch {
      setCheckoutError({ plan, message: 'Could not open Stripe Checkout. Please try again.' })
    } finally {
      setPendingPlan(null)
    }
  }

  async function manageBilling() {
    if (!accessToken) {
      onSignIn()
      return
    }
    setPortalPending(true)
    setPortalError('')
    try {
      const response = await fetch('/api/billing-portal', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      const result = await response.json()
      if (!response.ok) {
        setPortalError(result.error || 'Billing management is temporarily unavailable.')
        return
      }
      const url = new URL(result.url)
      if (url.origin !== 'https://billing.stripe.com') throw new Error('Unexpected billing portal destination')
      window.location.assign(url)
    } catch {
      setPortalError('Could not open billing management. Please try again.')
    } finally {
      setPortalPending(false)
    }
  }

  return (
    <main id="pricing" className="hero-section pricing-hero">
      <div className="hero-content">
        <h1 className="hero-title" aria-label="Choose your Solvely plan">
          <span className="hero-title-word" aria-hidden="true">Choose your </span>
          <BrushRevealWord word="Solvely" offset={0} />
          <span className="hero-title-word" aria-hidden="true"> plan</span>
        </h1>
        <p className="hero-subtitle">Start with homework help and step-by-step explanations. Solvely can also help you understand notes, research, code, and other material on your screen, with real-time lecture support for your study sessions.</p>
        <fieldset className="pricing-billing-toggle pricing-billing-toggle--hero" aria-label="Billing period">
          <legend>Billing period</legend>
          {billingOptions.map((option) => (
            <label key={option.value}>
              <input
                type="radio"
                name="pricing-billing-period"
                value={option.value}
                checked={billing === option.value}
                disabled={pendingPlan !== null}
                onChange={() => setBilling(option.value)}
              />
              <span>
                {option.label}
                {option.value === 'annual' && <em className="pricing-billing-toggle-saving"> -25%</em>}
              </span>
            </label>
          ))}
        </fieldset>
        {returnedFromCheckout && <p className="pricing-checkout-return" role="status">
          Returned from Stripe Checkout. Your plan updates once payment is confirmed.
        </p>}
      </div>

      <div className="pricing-options" aria-label="Subscription plans">
        {plans.map(({ id, flexible, featured }) => {
          const plan = billingPlans[id]
          const savings = billingPlans.monthly.price * plan.months - plan.price

          return (
            <article className="product-card pricing-option" data-featured={featured} key={flexible ? 'flexible' : id}>
              <header className="pricing-option-header">
                <div className="pricing-option-heading">
                  <h2>{plan.name}</h2>
                </div>
                <p className="pricing-option-description">{plan.description}</p>
              </header>

              <div className="pricing-option-billing" aria-live={flexible ? 'polite' : undefined}>
                <p className="pricing-option-price">
                  <strong>{formatPrice(plan.price)}</strong>
                  <span>{plan.period}</span>
                  {featured && <span className="pricing-best-value">Best value</span>}
                </p>
                {savings > 0 && <p className="pricing-option-savings">Save {formatPrice(savings)} vs. paying monthly</p>}
              </div>

              <div className="pricing-option-features">
                <h3>What’s included</h3>
                <ul>
                  {includedFeatures.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
              </div>

              <div className="pricing-option-action">
                <p className="pricing-renewal-note">Renews at {formatPrice(plan.price)} {plan.period} unless canceled. <a href="/billing-policy">Billing &amp; refunds</a></p>
                <button
                  className="download-link pricing-subscribe"
                  type="button"
                  disabled={pendingPlan !== null}
                  onClick={() => void subscribe(id)}
                >
                  {pendingPlan === id ? 'Opening checkout…' : `Subscribe ${plan.name === '3-Month' ? 'for 3 months' : plan.name.toLowerCase()}`}
                </button>
                {checkoutError?.plan === id && <p role="status">{checkoutError.message}</p>}
              </div>
            </article>
          )
        })}
      </div>

      <div className="pricing-portal-action">
        <h2>Already subscribed?</h2>
        <p>Manage your payment method, invoices, or subscription renewal.</p>
        <button className="download-link pricing-subscribe" type="button" disabled={portalPending} onClick={() => void manageBilling()}>
          {portalPending ? 'Opening billing…' : 'Manage subscription'}
        </button>
        {portalError && <p role="status">{portalError}</p>}
      </div>

    </main>
  )
}

import { useState } from 'react'
import { billingPlans, type BillingPlanId } from '../lib/billingPlans'
import './PricingContent.css'

const billingOptions = ['monthly', 'annual'] as const
const includedFeatures = [
  'Live help with questions on your screen',
  'Step-by-step explanations and hints',
  'Real-time lecture transcription',
]
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const formatPrice = (cents: number) => dollars.format(cents / 100)

export function PricingContent({ accessToken, onSignIn }: { accessToken?: string; onSignIn: () => void }) {
  const [billing, setBilling] = useState<(typeof billingOptions)[number]>('monthly')
  const [pendingPlan, setPendingPlan] = useState<BillingPlanId | null>(null)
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

  return (
    <main id="pricing" className="hero-section pricing-hero">
      <div className="hero-content">
        <h1 className="hero-title">Choose your Solvely plan</h1>
        <p className="hero-subtitle">Get screen help, step-by-step explanations, and live transcription on any plan.</p>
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
                  {flexible && (
                    <fieldset className="pricing-billing-toggle" aria-label="Billing period">
                      {billingOptions.map((option) => (
                        <label key={option}>
                          <input
                            type="radio"
                            name="pricing-billing-period"
                            value={option}
                            checked={billing === option}
                            disabled={pendingPlan !== null}
                            onChange={() => setBilling(option)}
                          />
                          <span>{billingPlans[option].name}</span>
                        </label>
                      ))}
                    </fieldset>
                  )}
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

    </main>
  )
}

import { useState } from 'react'
import type { BillingPlanId } from '../lib/billingPlans.ts'
import { PricingPageBody } from './PricingPageBody.tsx'

export function PricingContent({ accessToken, onSignIn }: { accessToken?: string; onSignIn: () => void }) {
  const [pendingPlan, setPendingPlan] = useState<BillingPlanId | null>(null)
  const [checkoutError, setCheckoutError] = useState<{ plan: BillingPlanId; message: string } | null>(null)
  const returnedFromCheckout = typeof window !== 'undefined'
    && new URLSearchParams(window.location.search).get('checkout') === 'returned'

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
        headers: { Authorization: 'Bearer ' + accessToken, 'Content-Type': 'application/json' },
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

  return <PricingPageBody pendingPlan={pendingPlan} checkoutError={checkoutError}
    returnedFromCheckout={returnedFromCheckout} onSubscribe={plan => void subscribe(plan)} />
}

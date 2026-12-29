import { billingPlans, type BillingPlanId } from '../lib/billingPlans.ts'
import { SeoContents, SeoFaq, SeoFooter, SeoPageHero, SeoRelated } from './SeoPageLayout.tsx'

const planIds: BillingPlanId[] = ['monthly', 'quarterly', 'annual']
const includedFeatures = [
  'On-screen help with coursework and code',
  'Step-by-step explanations and follow-up questions',
  'Live lecture transcription and saved sessions',
]
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const formatPrice = (cents: number) => dollars.format(cents / 100)
const pricingFaqs = [
  { question: 'How often does each plan renew?', answer: 'Monthly renews each month, 3-Month renews every three months, and Annual renews each year unless canceled.' },
  { question: 'What is included in a plan?', answer: 'Plans include on-screen study help, explanations and lecture transcription. Check the feature guides for setup and limitations.' },
  { question: 'How do I manage billing or request a refund?', answer: 'Read the billing and refund policy for cancellation and refund details. You can also contact support from your account.' },
]

export function PricingPageBody({ pendingPlan = null, checkoutError = null, returnedFromCheckout = false, onSubscribe }: {
  pendingPlan?: BillingPlanId | null
  checkoutError?: { plan: BillingPlanId; message: string } | null
  returnedFromCheckout?: boolean
  onSubscribe?: (plan: BillingPlanId) => void
}) {
  return (
    <>
      <main id="main">
        <SeoPageHero label="Pricing" title="Choose your HeySolvely plan"
          description="Compare monthly, 3-month and annual plans for on-screen study help and lecture transcription."
          action="Compare plans" actionHref="#plans"
          secondaryAction={{ label: 'Get the app', href: '/download' }} />
        <div className="search-landing-width seo-content">
          <SeoContents links={[
            { id: 'plans', label: 'Plans' }, { id: 'included', label: 'What’s included' }, { id: 'pricing-questions', label: 'Billing questions' },
          ]} />
          <section className="seo-section" id="plans">
            <h2>Compare plans</h2>
            <p className="seo-section-lede">Prices are in USD. Each subscription renews at the displayed rate unless canceled.</p>
            {returnedFromCheckout && <p className="seo-note" role="status">Returned from Stripe Checkout. Your plan updates once payment is confirmed.</p>}
            <div className="seo-plan-grid">
              {planIds.map(id => {
                const plan = billingPlans[id]
                const savings = billingPlans.monthly.price * plan.months - plan.price
                return <article className="seo-plan" key={id} data-featured={id === 'annual'}>
                  <h3>{plan.name}</h3>
                  <p>{plan.description}</p>
                  <p className="seo-plan-price"><strong>{formatPrice(plan.price)}</strong> <span>{plan.period}</span></p>
                  {savings > 0 && <p className="seo-plan-saving">Save {formatPrice(savings)} compared with monthly billing.</p>}
                  <button type="button" className="search-landing-action" disabled={pendingPlan !== null}
                    onClick={() => onSubscribe?.(id)}>
                    {pendingPlan === id ? 'Opening checkout…' : 'Subscribe ' + plan.name}
                  </button>
                  {checkoutError?.plan === id && <p role="status">{checkoutError.message}</p>}
                </article>
              })}
            </div>
          </section>
          <section className="seo-section" id="included">
            <h2>What’s included</h2>
            <ul className="seo-included">{includedFeatures.map(feature => <li key={feature}>{feature}</li>)}</ul>
            <p className="seo-section-lede">Explore the feature guides for setup steps and important limitations.</p>
          </section>
          <div id="pricing-questions" className="seo-anchor"><SeoFaq faqs={pricingFaqs} title="Billing questions" /></div>
          <p className="seo-source"><a href="/billing-policy">Read the billing and refund policy</a></p>
          <SeoRelated links={[
            { href: '/features/instant-capture', label: 'Quick Assist' },
            { href: '/features/lecture-transcription', label: 'Lecture transcription' },
            { href: '/download', label: 'Download and setup' },
          ]} />
        </div>
      </main>
      <SeoFooter />
    </>
  )
}

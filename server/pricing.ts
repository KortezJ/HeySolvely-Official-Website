import { billingPlans, type BillingPlanId } from '../src/lib/billingPlans.ts'

const noStore = { 'Cache-Control': 'no-store' }

export function handlePricing(request: Request) {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { ...noStore, 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS' },
    })
  }
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { ...noStore, Allow: 'GET, OPTIONS' } })

  const plans = (Object.entries(billingPlans) as Array<[BillingPlanId, (typeof billingPlans)[BillingPlanId]]>)
    .map(([id, plan]) => ({
      id,
      name: plan.name,
      price: plan.price,
      months: plan.months,
      period: plan.period,
      description: plan.description,
    }))

  return Response.json({ plans }, { headers: { ...noStore, 'Access-Control-Allow-Origin': '*' } })
}

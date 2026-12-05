import assert from 'node:assert/strict'
import { test } from 'node:test'
import { handlePricing } from '../server/pricing.ts'

test('pricing endpoint exposes the canonical website plan catalog', async () => {
  const response = handlePricing(new Request('https://www.heysolvely.com/api/pricing'))
  assert.equal(response.status, 200)
  const payload = await response.json() as { plans: Array<{ id: string; price: number; months: number; period: string }> }
  assert.deepEqual(payload.plans.map((plan) => plan.id), ['monthly', 'quarterly', 'annual'])
  assert.deepEqual(payload.plans.map((plan) => plan.price), [1999, 4999, 17999])
  assert.deepEqual(payload.plans.map((plan) => plan.months), [1, 3, 12])
  assert.deepEqual(payload.plans.map((plan) => plan.period), ['per month', 'every 3 months', 'per year'])
})

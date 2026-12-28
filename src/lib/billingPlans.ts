const monthlyPrice = 1999

export const billingPlans = {
  monthly: {
    name: 'Monthly', price: monthlyPrice, months: 1, interval: 'month', intervalCount: 1,
    period: 'per month', description: 'Study support, billed monthly.',
  },
  quarterly: {
    name: '3-Month', price: 4999, months: 3, interval: 'month', intervalCount: 3,
    period: 'every 3 months', description: 'Study support for three months.',
  },
  annual: {
    name: 'Annual', price: 17999, months: 12, interval: 'year', intervalCount: 1,
    period: 'per year', description: 'Study support all year long.',
  },
} as const

export type BillingPlanId = keyof typeof billingPlans

const monthlyPrice = 1999

export const billingPlans = {
  monthly: {
    name: 'Monthly', price: monthlyPrice, months: 1, interval: 'month', intervalCount: 1,
    period: 'per month', description: 'Stay flexible with one month of study help at a time.',
  },
  quarterly: {
    name: '3-Month', price: 4999, months: 3, interval: 'month', intervalCount: 3,
    period: 'every 3 months', description: 'Get three months of support for classes, projects, and exam prep.',
  },
  annual: {
    name: 'Annual', price: 17999, months: 12, interval: 'year', intervalCount: 1,
    period: 'per year', description: 'Get year-round study help at the lowest monthly cost.',
  },
} as const

export type BillingPlanId = keyof typeof billingPlans

const monthlyPrice = 1999

export const billingPlans = {
  monthly: {
    name: 'Monthly', price: monthlyPrice, months: 1, interval: 'month', intervalCount: 1,
    period: 'per month', description: 'Flexible AI homework help for daily questions, math practice, and focused study sessions.',
  },
  quarterly: {
    name: '3-Month', price: 4999, months: 3, interval: 'month', intervalCount: 3,
    period: 'every 3 months', description: 'Three months of step-by-step support for classes, projects, exams, and difficult subjects.',
  },
  annual: {
    name: 'Annual', price: 17999, months: 12, interval: 'year', intervalCount: 1,
    period: 'per year', description: 'Year-round study help with clear explanations, lecture transcription, and support across subjects.',
  },
} as const

export type BillingPlanId = keyof typeof billingPlans

import { handleBilling } from '../server/billing.ts'

export default { fetch: (request: Request) => handleBilling('billing-portal', request) }

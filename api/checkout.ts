import { handleBilling } from '../server/billing.ts'

export default { fetch: (request: Request) => handleBilling('checkout', request) }

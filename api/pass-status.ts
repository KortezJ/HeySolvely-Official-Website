import { handleBilling } from '../server/billing.ts'

export default { fetch: (request: Request) => handleBilling('pass-status', request) }

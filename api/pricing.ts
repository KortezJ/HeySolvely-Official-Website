import { handlePricing } from '../server/pricing.ts'

export default { fetch: (request: Request) => handlePricing(request) }

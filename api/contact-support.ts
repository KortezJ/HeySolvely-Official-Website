import { handleSupportEmail } from '../server/supportEmail.ts'

export default { fetch: (request: Request) => handleSupportEmail(request) }

import { handleDownloadEmail } from '../server/downloadEmail.ts'

export default { fetch: (request: Request) => handleDownloadEmail(request) }

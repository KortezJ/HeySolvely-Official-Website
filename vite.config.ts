import { Readable } from 'node:stream'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { handleBilling } from './server/billing.ts'

import { testPrepPages } from './build/test-prep/plugin.ts'
import { seoPagesPrerender } from './build/feature-pages.ts'

export default defineConfig(({ mode }) => ({
  server: { cors: false },
  build: { rolldownOptions: { input: ['index.html', 'test-prep/index.html'] } },
  plugins: [
    testPrepPages(),
    seoPagesPrerender(loadEnv(mode, process.cwd(), '').VITE_MAC_DOWNLOAD_URL?.trim()),
    react(),
    {
      name: 'solvely-billing-dev',
      configureServer(server) {
        const env = loadEnv(mode, process.cwd(), '')

        server.middlewares.use('/api', async (req, res, next) => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          const route = url.pathname.slice(1)
          if (route !== 'checkout' && route !== 'pass-status' && route !== 'stripe-webhook') {
            next()
            return
          }

          const headers = new Headers()
          for (const [name, value] of Object.entries(req.headers)) {
            for (const entry of Array.isArray(value) ? value : [value]) {
              if (entry !== undefined) headers.append(name, entry)
            }
          }
          const init: RequestInit & { duplex?: 'half' } = { method: req.method, headers }
          if (req.method === 'POST') {
            init.body = Readable.toWeb(req) as RequestInit['body']
            init.duplex = 'half'
          }
          const response = await handleBilling(route, new Request(url, init), env)
          res.writeHead(response.status, Object.fromEntries(response.headers))
          res.end(Buffer.from(await response.arrayBuffer()))
        })
      },
    },
  ],
}))

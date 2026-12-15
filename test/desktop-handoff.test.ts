import assert from 'node:assert/strict'
import { createHash, randomBytes, webcrypto } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import test from 'node:test'
import ts from 'typescript'

test('desktop handoff exchanges only the matching PKCE verifier once', async () => {
  const source = readFileSync(new URL('../supabase/functions/desktop-auth-handoff/index.ts', import.meta.url), 'utf8')
    .replace(/^import .*;\r?\n/gm, '')
  const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText
  const rows = new Map<string, Record<string, string>>()
  let handler: (request: Request) => Promise<Response>
  const createClient = (_url: string, key: string) => key === 'service'
    ? {
        from: () => ({
          delete: () => ({ lte: async () => ({ error: null }), eq: async () => ({ error: null }) }),
          insert: async (row: Record<string, string>) => { rows.set(row.code_hash, row); return { error: null } },
        }),
        rpc: async (_name: string, args: Record<string, string>) => {
          const row = rows.get(args.p_code_hash)
          if (!row || row.verifier_hash !== args.p_verifier_hash) return { data: null, error: null }
          rows.delete(args.p_code_hash)
          return { data: row, error: null }
        },
      }
    : { auth: { getUser: async (token: string) => ({ data: { user: token === 'access' ? { id: 'user' } : null } }) } }
  const env: Record<string, string> = { SUPABASE_URL: 'https://dry.invalid', SUPABASE_SERVICE_ROLE_KEY: 'service' }
  runInNewContext(js, {
    Deno: { env: { get: (key: string) => env[key] }, serve: (fn: typeof handler) => { handler = fn } },
    createClient, crypto: webcrypto, TextEncoder, Uint8Array, Request, Response, btoa, console,
  })
  const call = (body: object) => handler(new Request('https://dry.invalid/handoff', {
    method: 'POST', headers: { apikey: 'public', Authorization: 'Bearer access', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }))
  const verifier = randomBytes(32).toString('base64url')
  const codeChallenge = createHash('sha256').update(verifier).digest('base64url')
  const created = await call({ action: 'create', codeChallenge, refreshToken: 'refresh' })
  assert.equal(created.status, 200)
  const { code } = await created.json()
  assert.equal((await call({ action: 'exchange', code, verifier: randomBytes(32).toString('base64url') })).status, 401)
  const exchanged = await call({ action: 'exchange', code, verifier })
  assert.equal(exchanged.status, 200)
  assert.equal((await exchanged.json()).session.refresh_token, 'refresh')
  assert.equal((await call({ action: 'exchange', code, verifier })).status, 401)
})

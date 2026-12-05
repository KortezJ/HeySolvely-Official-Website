import assert from 'node:assert/strict'
import { test } from 'node:test'
import { handleDownloadEmail } from '../server/downloadEmail.ts'

const env = {
  RESEND_API_KEY: 're_fixture',
  RESEND_FROM_EMAIL: 'HeySolvely <downloads@example.com>',
  RESEND_REPLY_TO: 'support@example.com',
  DESKTOP_DOWNLOAD_URL: 'https://downloads.example.com/HeySolvely.exe',
}

function request(body: unknown, headers: Record<string, string> = {}) {
  return new Request('https://www.heysolvely.com/api/send-download-link', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

test('download email validates the address before calling Resend', async () => {
  const response = await handleDownloadEmail(request({ email: 'not-an-email' }), env)
  assert.equal(response.status, 400)
  assert.deepEqual(await response.json(), { error: 'Enter a valid email address.' })
})

test('download email returns a configuration error without exposing secrets', async () => {
  const response = await handleDownloadEmail(request({ email: 'student@example.com' }), {})
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { error: 'Download email delivery is temporarily unavailable.' })
})

test('download email sends the selected device link through Resend', async (t) => {
  let resendBody: Record<string, unknown> | undefined
  t.mock.method(globalThis, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    assert.equal(String(input), 'https://api.resend.com/emails')
    assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer re_fixture')
    resendBody = JSON.parse(String(init?.body)) as Record<string, unknown>
    return Response.json({ id: 'email_fixture' }, { status: 200 })
  })

  const response = await handleDownloadEmail(
    request({ email: 'Student+Mac@example.com', device: 'mac' }, { 'x-forwarded-for': '198.51.100.10' }),
    { ...env, MAC_DOWNLOAD_URL: 'https://downloads.example.com/HeySolvely.dmg' },
  )
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { ok: true })
  assert.deepEqual(resendBody?.to, ['student+mac@example.com'])
  assert.equal(resendBody?.from, env.RESEND_FROM_EMAIL)
  assert.equal(resendBody?.reply_to, env.RESEND_REPLY_TO)
  assert.equal(resendBody?.subject, 'Your HeySolvely Mac download link')
  assert.match(String(resendBody?.text), /https:\/\/downloads\.example\.com\/HeySolvely\.dmg/)
})

test('download email supports CORS preflight without sending mail', async () => {
  const response = await handleDownloadEmail(new Request('https://www.heysolvely.com/api/send-download-link', {
    method: 'OPTIONS',
    headers: { Origin: 'https://www.heysolvely.com' },
  }), {})
  assert.equal(response.status, 204)
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'https://www.heysolvely.com')
})

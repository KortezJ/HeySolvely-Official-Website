type Environment = Record<string, string | undefined>

const defaultWindowsDownloadPath = '/api/download-windows'

const noStore = {
  'Cache-Control': 'no-store',
}

const corsHeaders = {
  ...noStore,
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const attempts = new Map<string, { count: number; resetAt: number }>()
const rateLimitWindowMs = 60 * 60 * 1000
const rateLimitCount = 3

function getCorsOrigin(request: Request) {
  const origin = request.headers.get('Origin')
  if (origin === 'https://heysolvely.com' || origin === 'https://www.heysolvely.com') return origin
  if (origin?.startsWith('http://localhost:') || origin?.startsWith('http://127.0.0.1:')) return origin
  return 'https://www.heysolvely.com'
}

function json(body: Record<string, unknown>, status: number, request: Request) {
  return Response.json(body, {
    status,
    headers: { ...corsHeaders, 'Access-Control-Allow-Origin': getCorsOrigin(request) },
  })
}

function escapeHtml(value: string) {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }
  return value.replace(/[&<>"']/g, (character) => entities[character] || character)
}

function isValidEmail(value: unknown): value is string {
  return typeof value === 'string'
    && value.length <= 320
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function clientAddress(request: Request) {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')
    || 'unknown'
}

function allowAttempt(key: string) {
  const now = Date.now()
  const current = attempts.get(key)
  if (!current || current.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + rateLimitWindowMs })
    return true
  }
  if (current.count >= rateLimitCount) return false
  current.count += 1
  return true
}

function downloadUrlFor(device: 'windows' | 'mac', env: Environment, request: Request) {
  if (device === 'mac') return env.MAC_DOWNLOAD_URL || env.VITE_MAC_DOWNLOAD_URL || ''

  const configuredSiteUrl = env.APP_BASE_URL?.trim().replace(/\/+$/, '')
  const siteUrl = configuredSiteUrl || new URL(request.url).origin
  return `${siteUrl}${defaultWindowsDownloadPath}`
}

export async function handleDownloadEmail(request: Request, env: Environment = process.env) {
  const headers = { ...corsHeaders, 'Access-Control-Allow-Origin': getCorsOrigin(request) }
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { ...headers, Allow: 'POST, OPTIONS' } })
  }

  const resendKey = env.RESEND_API_KEY?.trim()
  const from = env.RESEND_FROM_EMAIL?.trim()
  if (!resendKey || !from) {
    return json({ error: 'Download email delivery is temporarily unavailable.' }, 503, request)
  }

  let body: { email?: unknown; device?: unknown }
  try {
    body = await request.json() as { email?: unknown; device?: unknown }
  } catch {
    return json({ error: 'Enter a valid email address.' }, 400, request)
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const device = body.device === 'mac' ? 'mac' : 'windows'
  if (!isValidEmail(email)) return json({ error: 'Enter a valid email address.' }, 400, request)

  const downloadUrl = downloadUrlFor(device, env, request)
  if (!downloadUrl) return json({ error: 'Mac downloads are not available yet.' }, 400, request)

  const rateLimitKey = `${clientAddress(request)}:${email}`
  if (!allowAttempt(rateLimitKey)) {
    return json({ error: 'Too many requests. Please try again later.' }, 429, request)
  }

  const deviceLabel = device === 'mac' ? 'Mac' : 'Windows'
  const safeDownloadUrl = escapeHtml(downloadUrl)
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;line-height:1.6;color:#172336">
      <h1 style="font-size:22px;margin:0 0 12px">Your HeySolvely download link</h1>
      <p>Here is the HeySolvely ${deviceLabel} download link you requested.</p>
      <p><a href="${safeDownloadUrl}" style="display:inline-block;padding:11px 16px;border-radius:8px;background:#0096f3;color:#fff;text-decoration:none;font-weight:600">Download for ${deviceLabel}</a></p>
      <p style="font-size:13px;color:#64748b">If you did not request this email, you can ignore it.</p>
    </div>
  `
  const text = [
    'Your HeySolvely download link',
    '',
    `Download HeySolvely for ${deviceLabel}: ${downloadUrl}`,
    '',
    'If you did not request this email, you can ignore it.',
  ].join('\n')

  try {
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        ...(env.RESEND_REPLY_TO?.trim() ? { reply_to: env.RESEND_REPLY_TO.trim() } : {}),
        subject: `Your HeySolvely ${deviceLabel} download link`,
        html,
        text,
      }),
    })

    if (!resendResponse.ok) {
      console.error('Resend download email failed with status', resendResponse.status)
      return json({ error: 'We could not send the download email. Please try again.' }, 502, request)
    }
  } catch {
    return json({ error: 'We could not send the download email. Please try again.' }, 502, request)
  }

  return json({ ok: true }, 200, request)
}

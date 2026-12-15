import { createClient } from '@supabase/supabase-js'

const subjects = ['Technical issue', 'Account', 'Billing', 'Feedback', 'Other']
const headers = {
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const attempts = new Map<string, { count: number; expires: number }>()

function json(body: Record<string, unknown>, status: number) {
  return Response.json(body, { status, headers })
}

export async function handleSupportEmail(request: Request, env = process.env) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405)

  const token = request.headers.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  if (!token) return json({ error: 'Sign in to send a support request.' }, 401)

  const url = env.SUPABASE_URL || env.VITE_SUPABASE_URL
  const key = env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY
  const resendKey = env.RESEND_API_KEY?.trim()
  const from = env.RESEND_FROM_EMAIL?.trim()
  if (!url || !key || !resendKey || !from) return json({ error: 'Support email is temporarily unavailable.' }, 503)

  let body: { subject?: unknown; message?: unknown } | null
  try {
    const text = await request.text()
    if (text.length > 24_000) return json({ error: 'Your message is too long.' }, 413)
    body = JSON.parse(text)
  } catch {
    return json({ error: 'Choose a subject and enter a message.' }, 400)
  }
  const subject = body?.subject
  const message = typeof body?.message === 'string' ? body.message.trim() : ''
  if (typeof subject !== 'string' || !subjects.includes(subject) || !message || message.length > 4000) {
    return json({ error: 'Choose a subject and enter a message of up to 4,000 characters.' }, 400)
  }

  try {
    const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    const { data: { user }, error } = await supabase.auth.getUser(token)
    if (error || !user?.email || !user.email_confirmed_at) {
      return json({ error: 'Sign in with a verified email to contact support.' }, 401)
    }

    const now = Date.now()
    for (const [id, entry] of attempts) {
      if (entry.expires <= now) attempts.delete(id)
    }
    const entry = attempts.get(user.id) ?? { count: 0, expires: now + 3600_000 }
    if (entry.count >= 5) return json({ error: 'Too many requests. Please try again later.' }, 429)
    entry.count += 1
    attempts.set(user.id, entry)

    const email = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: ['support@heysolvely.com'],
        reply_to: user.email,
        subject: `HeySolvely support: ${subject}`,
        text: `From: ${user.email}\n\n${message}`,
      }),
      signal: AbortSignal.timeout(12_000),
    })
    if (!email.ok) return json({ error: 'Your message could not be sent. Please try again.' }, 502)
    return json({ ok: true }, 200)
  } catch {
    return json({ error: 'Your message could not be sent. Please try again.' }, 502)
  }
}

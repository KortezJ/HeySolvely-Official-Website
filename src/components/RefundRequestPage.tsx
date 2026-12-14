import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import './SupportPages.css'

type RefundReason = 'charged_by_mistake' | 'unused' | 'technical_issue' | 'other'

export function RefundRequestPage() {
  const [userId, setUserId] = useState<string | null>(null)
  const [reason, setReason] = useState<RefundReason>('unused')
  const [details, setDetails] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [authLoaded, setAuthLoaded] = useState(false)

  useEffect(() => {
    let active = true
    if (!supabase) {
      setAuthLoaded(true)
      return () => { active = false }
    }
    const client = supabase
    void client.auth.getSession().then(({ data }) => {
      if (active) setUserId(data.session?.user.id ?? null)
    }).catch(() => {
      if (active) setError('Sign-in is temporarily unavailable. Please try again later.')
    }).finally(() => {
      if (active) setAuthLoaded(true)
    })
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')
    setError('')
    const client = supabase
    if (!client) {
      setSubmitting(false)
      setError('Refund requests are temporarily unavailable. Please email support@heysolvely.com.')
      return
    }
    const { data, error: requestError } = await client.rpc('submit_refund_request', {
      p_reason: reason,
      p_details: details.trim(),
    })
    setSubmitting(false)
    if (requestError) {
      setError(requestError.message.includes('limit')
        ? 'This account has reached the refund request limit. Contact support@heysolvely.com for help.'
        : 'We could not submit your request. Please try again or email support@heysolvely.com.')
      return
    }
    setDetails('')
    setMessage(`Your request was submitted. Reference: ${String(data)}`)
  }

  return (
    <main className="support-page">
      <div className="support-shell">
        <a className="support-back-link" href="/pricing">← Back to pricing</a>
        <section className="support-card">
          <h1>Request a refund review</h1>
          <p>Send a request for our support team to review. This form records the request; it does not issue a refund automatically.</p>
          {!authLoaded ? (
            <div className="support-message">Checking your sign-in…</div>
          ) : !userId ? (
            <div className="support-message">Sign in to submit a refund request. You can also email <a href="mailto:support@heysolvely.com">support@heysolvely.com</a>.</div>
          ) : (
            <form className="support-form" onSubmit={submit}>
              <label>
                Reason
                <select value={reason} onChange={(event) => setReason(event.target.value as RefundReason)}>
                  <option value="charged_by_mistake">I was charged by mistake</option>
                  <option value="unused">I did not use the subscription</option>
                  <option value="technical_issue">The product did not work for me</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label>
                Details (optional)
                <textarea maxLength={2000} value={details} onChange={(event) => setDetails(event.target.value)} placeholder="Tell us what happened and when. Do not include payment card numbers or screenshots." />
              </label>
              {message && <div className="support-message">{message}</div>}
              {error && <div className="support-message support-error">{error}</div>}
              <button className="support-button" type="submit" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit request'}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  )
}

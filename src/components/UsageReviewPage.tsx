import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import './SupportPages.css'

type UsageReview = {
  user_id: string
  total_attempts: number
  successful_usages: number
  successful_scans: number
  successful_screen_requests: number
  useful_answers: number
  failed: number
  rejected: number
  cancelled: number
  started: number
  events: Array<Record<string, unknown>>
  billing_events: Array<Record<string, unknown>>
  refund_requests: Array<Record<string, unknown>>
}

type RefundQueueEntry = {
  id: string
  user_id: string
  email: string | null
  reason: string
  details: string
  status: string
  review_note: string | null
  created_at: string
  total_attempts: number
  successful_usages: number
  successful_scans: number
  successful_screen_requests: number
}

function displayDate(value: unknown) {
  if (typeof value !== 'string') return 'Unknown time'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Unknown time' : date.toLocaleString()
}

export function UsageReviewPage() {
  const client = supabase
  const [isAdmin, setIsAdmin] = useState(false)
  const [userId, setUserId] = useState('')
  const [review, setReview] = useState<UsageReview | null>(null)
  const [refundQueue, setRefundQueue] = useState<RefundQueueEntry[]>([])
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [queueLoading, setQueueLoading] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const loadRefundQueue = async () => {
    if (!client) {
      setQueueLoading(false)
      setError('The support database is not configured in this environment.')
      return
    }
    setQueueLoading(true)
    const { data, error: queryError } = await client.rpc('list_refund_requests', {
      p_status: 'open',
      p_limit: 100,
    })
    setQueueLoading(false)
    if (queryError) {
      setError('Could not load the refund inbox. Check the support role and database configuration.')
      return
    }
    setRefundQueue(Array.isArray(data) ? data as RefundQueueEntry[] : [])
  }

  useEffect(() => {
    let active = true
    if (!client) {
      setLoading(false)
      setError('The support database is not configured in this environment.')
      return () => { active = false }
    }
    void client.auth.getSession().then(async ({ data }) => {
      const role = data.session?.user.app_metadata?.role
      if (active) {
        setIsAdmin(role === 'support_admin' || role === 'admin')
        setLoading(false)
        if (role === 'support_admin' || role === 'admin') await loadRefundQueue()
      }
    }).catch(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  const loadReviewFor = async (idValue: string) => {
    if (!client) {
      setError('The support database is not configured in this environment.')
      return
    }
    const id = idValue.trim()
    if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)) {
      setError('Enter a valid account UUID.')
      return
    }
    setUserId(id)
    setError('')
    setMessage('')
    setLoading(true)
    const { data, error: queryError } = await client.rpc('get_user_usage_review', { p_user_id: id })
    setLoading(false)
    if (queryError) {
      setReview(null)
      setError('Could not load this account. Check your support role and the account UUID.')
      return
    }
    setReview(data as UsageReview)
  }

  const loadReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void loadReviewFor(userId)
  }

  const updateRefund = async (requestId: string, status: 'in_review' | 'approved' | 'denied') => {
    if (!client) {
      setError('The support database is not configured in this environment.')
      return
    }
    setBusyId(requestId)
    setError('')
    const { error: updateError } = await client.rpc('review_refund_request', {
      p_request_id: requestId,
      p_status: status,
      p_review_note: reviewNotes[requestId]?.trim() || null,
    })
    setBusyId(null)
    if (updateError) {
      setError('Could not update the refund review. Please refresh and try again.')
      return
    }
    await loadRefundQueue()
    if (userId) await loadReviewFor(userId)
    setMessage('Refund review status saved. Any payment refund still needs to be completed separately in Stripe.')
  }

  return (
    <main className="support-page">
      <div className="support-shell">
        <a className="support-back-link" href="/">← Back to HeySolvely</a>
        <section className="support-card">
          <h1>Usage and refund review</h1>
          <p>Review total assistant attempts, completed answers, completed auto-scans, failures, quota rejections, and billing events for one account. Prompts, screenshots, and transcripts are not included.</p>
          {loading && !review ? <div className="support-message">Checking access…</div> : null}
          {!loading && !isAdmin ? <div className="support-message support-error">This page is restricted to support administrators.</div> : null}
          {isAdmin && (
            <>
              <div className="support-section-heading">
                <h2>Refund inbox</h2>
                <button className="support-button" type="button" onClick={() => void loadRefundQueue()} disabled={queueLoading}>
                  {queueLoading ? 'Refreshing…' : 'Refresh inbox'}
                </button>
              </div>
              {refundQueue.length ? (
                <ul className="usage-list">
                  {refundQueue.map((item) => (
                    <li key={item.id}>
                      <strong>{item.email || 'Email unavailable'} · {item.reason.replaceAll('_', ' ')} · {item.status}</strong>
                      <div>{displayDate(item.created_at)} · {item.total_attempts} attempts · {item.successful_usages} successful usages · {item.successful_scans} successful auto-scans · {item.successful_screen_requests} successful screen analyses</div>
                      <div>Account: {item.user_id}</div>
                      <p>{item.details || 'No additional details provided.'}</p>
                      <label className="support-note-label">
                        Review note
                        <textarea
                          maxLength={2000}
                          value={reviewNotes[item.id] ?? item.review_note ?? ''}
                          onChange={(event) => setReviewNotes((current) => ({ ...current, [item.id]: event.target.value }))}
                          placeholder="Record the reason for your decision."
                        />
                      </label>
                      <div className="usage-actions">
                        <button className="support-button" type="button" onClick={() => void loadReviewFor(item.user_id)}>View full usage</button>
                        {(['in_review', 'approved', 'denied'] as const).map((status) => (
                          <button className="support-button" key={status} type="button" disabled={busyId === item.id} onClick={() => void updateRefund(item.id, status)}>
                            {status === 'in_review' ? 'Mark in review' : status === 'approved' ? 'Mark approved' : 'Mark denied'}
                          </button>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <p>{queueLoading ? 'Loading refund inbox…' : 'No pending refund requests.'}</p>}

              <h2>Look up an account</h2>
              <form className="support-form" onSubmit={loadReview}>
                <label>
                  Supabase account UUID
                  <input value={userId} onChange={(event) => setUserId(event.target.value)} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" />
                </label>
                <button className="support-button" type="submit" disabled={loading}>{loading ? 'Loading…' : 'Load usage'}</button>
              </form>
              {message && <div className="support-message">{message}</div>}
              {error && <div className="support-message support-error">{error}</div>}
              {review && (
                <>
                  <div className="usage-metrics">
                    {[
                      ['Total attempts', review.total_attempts],
                      ['Successful usages', review.successful_usages],
                      ['Successful auto-scans', review.successful_scans],
                      ['Successful screen analyses', review.successful_screen_requests],
                      ['Useful answers', review.useful_answers],
                      ['Failed', review.failed],
                      ['Rejected', review.rejected],
                    ].map(([label, value]) => <div className="usage-metric" key={label}><span>{label}</span><strong>{value}</strong></div>)}
                  </div>

                  <h2>Usage history</h2>
                  <ul className="usage-list">
                    {review.events.map((item, index) => (
                      <li key={`${String(item.request_id)}-${index}`}>
                        <strong>{String(item.event_type)} · {String(item.status)}</strong>
                        <div>{displayDate(item.occurred_at)} · {String(item.feature || 'assistant')}{(item.metadata as Record<string, unknown> | undefined)?.has_image === true ? ' · screen capture' : ''}</div>
                        <div>Output: {String(item.output_chars ?? 0)} characters · {String(item.duration_ms ?? 0)} ms</div>
                      </li>
                    ))}
                  </ul>

                  <h2>Billing history</h2>
                  <ul className="usage-list">
                    {review.billing_events.map((item, index) => (
                      <li key={`${String(item.event_type)}-${index}`}>
                        <strong>{String(item.event_type)} · {String(item.status)}</strong>
                        <div>{displayDate(item.occurred_at)} · {item.amount == null ? 'Amount unavailable' : `${String(item.currency || '').toUpperCase()} ${String(item.amount)}`}</div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  )
}

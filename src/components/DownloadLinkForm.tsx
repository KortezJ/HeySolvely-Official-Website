import { useState, type FormEvent } from 'react'
import { MAC_DOWNLOAD_URL } from '../lib/desktopDownload'

type Device = 'windows' | 'mac'

export function DownloadLinkForm() {
  const [email, setEmail] = useState('')
  const [device, setDevice] = useState<Device>('windows')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return

    setStatus('sending')
    setMessage('')
    try {
      const response = await fetch('/api/send-download-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, device }),
      })
      const result = await response.json().catch(() => ({})) as { error?: string }
      if (!response.ok) throw new Error(result.error || 'We could not send the link.')
      setStatus('sent')
      setMessage('Check your inbox for the download link.')
      setEmail('')
    } catch (error) {
      setStatus('error')
      setMessage(error instanceof Error ? error.message : 'We could not send the link. Please try again.')
    }
  }

  return (
    <form className="download-link-form" onSubmit={handleSubmit}>
      <div className="download-link-form-copy">
        <strong>Want the link on another device?</strong>
        <span>Send the HeySolvely download link to your email.</span>
      </div>
      <div className="download-link-form-fields">
        <label className="sr-only" htmlFor="download-link-email">Email address</label>
        <input
          id="download-link-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          required
          disabled={status === 'sending'}
        />
        {MAC_DOWNLOAD_URL && (
          <label className="sr-only" htmlFor="download-link-device">Device</label>
        )}
        {MAC_DOWNLOAD_URL && (
          <select
            id="download-link-device"
            value={device}
            onChange={(event) => setDevice(event.target.value as Device)}
            disabled={status === 'sending'}
            aria-label="Choose a device"
          >
            <option value="windows">Windows</option>
            <option value="mac">Mac</option>
          </select>
        )}
        <button type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Email me the link'}
        </button>
      </div>
      {message && (
        <p className={`download-link-form-status is-${status}`} role="status" aria-live="polite">
          {message}
        </p>
      )}
    </form>
  )
}

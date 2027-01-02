import { useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import type { AuthMode } from './AuthModal'
import { MAC_DOWNLOAD_URL } from '../lib/desktopDownload'
import { BrandMark } from './BrandMark'

type Device = 'windows' | 'mac'

export function DownloadLinkDialog({ onClose, onAuthRequest }: {
  onClose: () => void
  onAuthRequest?: (mode: AuthMode) => void
}) {
  const id = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const emailInputRef = useRef<HTMLInputElement>(null)
  const [email, setEmail] = useState('')
  const [device, setDevice] = useState<Device>('windows')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [message, setMessage] = useState('')

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const previousFocus = document.activeElement
    dialog.showModal()
    emailInputRef.current?.focus()
    return () => {
      dialog.close()
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus()
    }
  }, [])

  function close() {
    if (status !== 'sending') onClose()
  }

  function requestAuth(mode: AuthMode) {
    onClose()
    onAuthRequest?.(mode)
  }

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

  return createPortal(
    <dialog
      ref={dialogRef}
      className="auth-modal mobile-download-modal"
      aria-labelledby={id + '-title'}
      aria-describedby={id + '-description'}
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === event.currentTarget) close() }}
    >
      <div className="auth-modal-content">
        <div className="auth-modal-header">
          <p className="auth-brand"><BrandMark />HeySolvely</p>
          <h2 id={id + '-title'}>Solvely is a desktop app</h2>
          <p id={id + '-description'} className="auth-description">
            Send the download link to your email and open HeySolvely on your computer.
          </p>
          <button className="auth-modal-close" type="button" onClick={close}
            disabled={status === 'sending'} aria-label="Close download link dialog">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        </div>
        <form className="auth-form mobile-download-form" onSubmit={handleSubmit}>
          <label htmlFor={id + '-email'}>Email <span className="auth-required-mark" aria-hidden="true">*</span></label>
          <input ref={emailInputRef} id={id + '-email'} type="email" value={email}
            onChange={event => setEmail(event.target.value)} placeholder="you@example.com"
            autoComplete="email" required disabled={status === 'sending'} />
          <label htmlFor={id + '-device'}>Computer <span className="auth-required-mark" aria-hidden="true">*</span></label>
          <select id={id + '-device'} value={device} onChange={event => setDevice(event.target.value as Device)}
            disabled={status === 'sending'} required>
            <option value="windows">Windows</option>
            <option value="mac" disabled={!MAC_DOWNLOAD_URL}>Mac{MAC_DOWNLOAD_URL ? '' : ' (coming soon)'}</option>
          </select>
          {message && <p className={`download-link-form-status is-${status}`} role="status" aria-live="polite">{message}</p>}
          <button className="download-link auth-submit" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send download link'}
          </button>
        </form>
        {onAuthRequest && <div className="auth-modal-footer mobile-download-footer">
          {status === 'sent' && <button className="download-link mobile-download-account-button" type="button" onClick={() => requestAuth('sign-up')}>
            Create your account
          </button>}
          <p className="auth-mode-prompt"><span>Already have an account?</span>
            <button className="auth-mode-switch" type="button" onClick={() => requestAuth('sign-in')}>Sign in</button>
          </p>
        </div>}
      </div>
    </dialog>,
    document.body,
  )
}

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { AuthMode } from './AuthModal'
import { MAC_DOWNLOAD_URL } from '../lib/desktopDownload'
import { BrandMark } from './BrandMark'

type Device = 'windows' | 'mac'

function detectMobileDevice() {
  if (typeof window === 'undefined') return false
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
    || window.matchMedia('(max-width: 768px)').matches
}

interface DownloadLinkFormProps {
  authReady?: boolean
  onAuthRequest?: (mode: AuthMode) => void
  session?: Session | null
  suppressAutoPrompt?: boolean
}

const mobilePromptStorageKey = 'heysolvely-mobile-download-prompt-seen'

export function DownloadLinkForm({ authReady = true, onAuthRequest, session, suppressAutoPrompt = false }: DownloadLinkFormProps) {
  const emailInputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [email, setEmail] = useState('')
  const [device, setDevice] = useState<Device>('windows')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [isMobile, setIsMobile] = useState(detectMobileDevice)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 768px)')
    const updateDevice = () => setIsMobile(detectMobileDevice())
    updateDevice()
    mediaQuery.addEventListener?.('change', updateDevice)
    return () => mediaQuery.removeEventListener?.('change', updateDevice)
  }, [])

  useEffect(() => {
    if (!isMobile || !authReady || session || suppressAutoPrompt) return undefined

    let shouldOpen = true
    try {
      shouldOpen = window.sessionStorage.getItem(mobilePromptStorageKey) !== 'true'
      if (shouldOpen) window.sessionStorage.setItem(mobilePromptStorageKey, 'true')
    } catch {
      // Private browsing modes can block sessionStorage; the prompt still works.
    }

    if (!shouldOpen) return undefined
    const timer = window.setTimeout(() => setIsOpen(true), 280)
    return () => window.clearTimeout(timer)
  }, [authReady, isMobile, session, suppressAutoPrompt])

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()

    return () => {
      if (dialog.open) dialog.close()
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return undefined
    emailInputRef.current?.focus()
  }, [isOpen])

  function openModal() {
    setStatus('idle')
    setMessage('')
    setIsOpen(true)
  }

  function closeModal() {
    if (status !== 'sending') setIsOpen(false)
  }

  function requestAuth(mode: AuthMode) {
    closeModal()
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

  return (
    <>
      <button
        className="download-link-mobile-trigger"
        type="button"
        onClick={openModal}
        aria-label="Send the desktop app link to email"
        title="Send the desktop app link to email"
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
          <g transform="translate(3 3)" fill="currentColor">
            <path d="m11.544.458c-.413-.414-1.016-.562-1.573-.381L1.078,2.935C.486,3.125.077,3.627.01,4.244c-.068.618.224,1.197.761,1.511l2.784,1.63,2.74-2.74c.293-.293.768-.293,1.061,0,.293.293.293.768,0,1.061l-2.736,2.736,1.626,2.789c.283.486.784.771,1.334.771.058,0,.116-.003.175-.01.618-.067,1.12-.476,1.311-1.068l2.858-8.894c.179-.557.033-1.159-.38-1.572Z" />
          </g>
        </svg>
        <span>Send download link</span>
      </button>

      <dialog
        ref={dialogRef}
        className="auth-modal mobile-download-modal"
        aria-labelledby="download-link-modal-title"
        aria-describedby="download-link-modal-description"
        onCancel={(event) => {
          event.preventDefault()
          closeModal()
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeModal()
        }}
      >
        <div className="auth-modal-content">
          <div className="auth-modal-header">
            <p className="auth-brand"><BrandMark />HeySolvely</p>
            <h2 id="download-link-modal-title">Solvely is a desktop app</h2>
            <p id="download-link-modal-description" className="auth-description">
              Send the download link to your email and open HeySolvely on your computer.
            </p>
            <button
              className="auth-modal-close"
              type="button"
              onClick={closeModal}
              disabled={status === 'sending'}
              aria-label="Close download link dialog"
            >
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="m5 5 10 10M15 5 5 15" />
              </svg>
            </button>
          </div>

          <form className="auth-form mobile-download-form" onSubmit={handleSubmit}>
            <label htmlFor="download-link-email">Email <span className="auth-required-mark" aria-hidden="true">*</span></label>
            <input
              ref={emailInputRef}
              id="download-link-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
              disabled={status === 'sending'}
            />
            <label htmlFor="download-link-device">Computer <span className="auth-required-mark" aria-hidden="true">*</span></label>
            <select
              id="download-link-device"
              value={device}
              onChange={(event) => setDevice(event.target.value as Device)}
              disabled={status === 'sending'}
              required
            >
              <option value="windows">Windows</option>
              <option value="mac" disabled={!MAC_DOWNLOAD_URL}>Mac{MAC_DOWNLOAD_URL ? '' : ' (coming soon)'}</option>
            </select>
            {message && (
              <p className={`download-link-form-status is-${status}`} role="status" aria-live="polite">
                {message}
              </p>
            )}
            <button className="download-link auth-submit" type="submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send download link'}
            </button>
          </form>

          <div className="auth-modal-footer mobile-download-footer">
            {status === 'sent' && onAuthRequest && (
              <button className="download-link mobile-download-account-button" type="button" onClick={() => requestAuth('sign-up')}>
                Create your account
              </button>
            )}
            {onAuthRequest && (
              <p className="auth-mode-prompt">
                <span>Already have an account?</span>
                <button className="auth-mode-switch" type="button" onClick={() => requestAuth('sign-in')}>
                  Sign in
                </button>
              </p>
            )}
          </div>
        </div>
      </dialog>
    </>
  )
}

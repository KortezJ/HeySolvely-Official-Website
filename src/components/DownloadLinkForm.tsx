import { useEffect, useRef, useState, type FormEvent } from 'react'
import { MAC_DOWNLOAD_URL } from '../lib/desktopDownload'

type Device = 'windows' | 'mac'

function detectMobileDevice() {
  if (typeof window === 'undefined') return false
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
    || window.matchMedia('(max-width: 768px)').matches
}

export function DownloadLinkForm() {
  const emailInputRef = useRef<HTMLInputElement>(null)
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
    if (!isOpen) return undefined
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && status !== 'sending') setIsOpen(false)
    }
    document.addEventListener('keydown', handleEscape)
    emailInputRef.current?.focus()
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, status])

  if (!isMobile) return null

  function openModal() {
    setStatus('idle')
    setMessage('')
    setIsOpen(true)
  }

  function closeModal() {
    if (status !== 'sending') setIsOpen(false)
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
      <button className="download-link-mobile-trigger" type="button" onClick={openModal}>
        Want the link on another device?
      </button>

      {isOpen && (
        <div className="download-link-modal" role="presentation" onMouseDown={closeModal}>
          <form
            className="download-link-modal-card"
            onSubmit={handleSubmit}
            onMouseDown={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="download-link-modal-title"
            aria-describedby="download-link-modal-description"
          >
            <button
              className="download-link-modal-close"
              type="button"
              onClick={closeModal}
              disabled={status === 'sending'}
              aria-label="Close download link dialog"
            >
              ×
            </button>
            <div className="download-link-modal-copy">
              <strong id="download-link-modal-title">This is a desktop app</strong>
              <span id="download-link-modal-description">
                Send the download link to your email and open HeySolvely on your computer.
              </span>
            </div>
            <div className="download-link-form-fields">
              <label className="sr-only" htmlFor="download-link-email">Email address</label>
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
                {status === 'sending' ? 'Sending…' : 'Send download link'}
              </button>
            </div>
            {message && (
              <p className={`download-link-form-status is-${status}`} role="status" aria-live="polite">
                {message}
              </p>
            )}
          </form>
        </div>
      )}
    </>
  )
}

import { useLayoutEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { BrandMark } from './BrandMark'

export type AuthMode = 'sign-in' | 'sign-up'

interface AuthModalProps {
  mode: AuthMode
  onClose: () => void
  onModeChange: (mode: AuthMode) => void
  redirectTo?: string
  onAuthenticated?: (session: Session) => void
}

export function AuthModal({ mode, onClose, onModeChange, redirectTo, onAuthenticated }: AuthModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const previousModeHeight = useRef<number | null>(null)
  const outgoingModeFade = useRef<Animation | null>(null)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => {
      outgoingModeFade.current?.cancel()
      outgoingModeFade.current = null
      dialog?.close()
    }
  }, [])

  useLayoutEffect(() => {
    if (!isClosing) return

    outgoingModeFade.current?.cancel()
    outgoingModeFade.current = null
    const animations = dialogRef.current?.getAnimations() ?? []
    let active = true
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (active) onClose()
    })
    return () => { active = false }
  }, [isClosing, onClose])

  useLayoutEffect(() => {
    const fromHeight = previousModeHeight.current
    previousModeHeight.current = null
    const dialog = dialogRef.current
    const content = contentRef.current
    if (fromHeight === null || !dialog || !content || isClosing) return

    outgoingModeFade.current?.cancel()
    outgoingModeFade.current = null
    const toHeight = dialog.offsetHeight
    const resize = fromHeight === toHeight ? null : dialog.animate(
      [
        { height: `${fromHeight}px`, overflow: 'hidden' },
        { height: `${toHeight}px`, overflow: 'hidden' },
      ],
      { duration: 330, easing: 'cubic-bezier(0.25, 0.65, 0.3, 1)' },
    )
    const fade = content.animate(
      [{ opacity: 0.24, translate: '0 4px' }, { opacity: 1, translate: '0 0' }],
      { duration: 280, delay: 35, easing: 'ease-out', fill: 'backwards' },
    )

    return () => {
      resize?.cancel()
      fade.cancel()
    }
  }, [mode, isClosing])

  const isSignUp = mode === 'sign-up'
  const authRedirectUrl = redirectTo || (
    window.location.pathname === '/desktop-auth'
      ? `${window.location.origin}${window.location.pathname}${window.location.search}`
      : `${window.location.origin}/onboarding`
  )

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    const name = fullName.trim()
    if (isSignUp && !name) {
      setErrorMessage('Enter your full name.')
      return
    }

    if (!supabase) {
      setErrorMessage('Authentication is not configured yet. Add the Supabase values to .env.local.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = isSignUp
        ? await supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: authRedirectUrl, data: { full_name: name } },
          })
        : await supabase.auth.signInWithPassword({ email, password })

      if (result.error) {
        setErrorMessage(result.error.message)
        return
      }

      if (isSignUp && !result.data.session) {
        setSuccessMessage('Account created. Check your email to confirm your account, then sign in.')
        return
      }

      if (result.data.session && onAuthenticated) {
        onAuthenticated(result.data.session)
        return
      }

      if (window.location.pathname !== '/desktop-auth') {
        window.location.assign(authRedirectUrl)
        return
      }

      setIsClosing(true)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Authentication failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleSignIn() {
    setErrorMessage('')
    setSuccessMessage('')

    if (!supabase) {
      setErrorMessage('Authentication is not configured yet. Add the Supabase values to .env.local.')
      return
    }

    setIsSubmitting(true)
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: authRedirectUrl,
          skipBrowserRedirect: true,
        },
      })

      if (error) {
        setErrorMessage(error.message)
        return
      }

      if (!data.url) {
        setErrorMessage('Google sign-in could not be started. Please try again.')
        return
      }

      window.location.assign(data.url)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Google sign-in failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function switchMode() {
    if (outgoingModeFade.current) return

    const applyMode = () => {
      setErrorMessage('')
      setSuccessMessage('')
      onModeChange(isSignUp ? 'sign-in' : 'sign-up')
    }

    const dialog = dialogRef.current
    const content = contentRef.current
    if (!dialog || !content || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      applyMode()
      return
    }

    const fade = content.animate(
      [{ opacity: Number(getComputedStyle(content).opacity) }, { opacity: 0.24 }],
      { duration: 105, easing: 'ease-in', fill: 'forwards' },
    )
    outgoingModeFade.current = fade
    void fade.finished.then(() => {
      if (outgoingModeFade.current !== fade) return
      previousModeHeight.current = dialog.offsetHeight
      applyMode()
    }, () => {})
  }

  return (
    <dialog
      ref={dialogRef}
      className="auth-modal"
      data-closing={isClosing}
      aria-labelledby="auth-modal-title"
      aria-describedby="auth-modal-description"
      onCancel={(event) => {
        event.preventDefault()
        setIsClosing(true)
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) setIsClosing(true)
      }}
    >
      <div ref={contentRef} className="auth-modal-content" inert={isClosing}>
        <div className="auth-modal-header">
          <p className="auth-brand"><BrandMark />HeySolvely</p>
          <h2 id="auth-modal-title">{isSignUp ? 'Create an account' : 'Welcome back'}</h2>
          <p id="auth-modal-description" className="auth-description">
            {isSignUp ? 'Sign up to get started with HeySolvely.' : 'Sign in to continue to HeySolvely.'}
          </p>
          <button className="auth-modal-close" type="button" onClick={() => setIsClosing(true)} aria-label="Close authentication dialog">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        </div>

        <button className="download-link auth-google" type="button" onClick={() => void handleGoogleSignIn()} disabled={isSubmitting}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
            <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.9Z" />
            <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.6l-6.6-5a12.3 12.3 0 0 1-18.3-6.5H5.8v5.2A20 20 0 0 0 24 44Z" />
            <path fill="#FBBC05" d="M12.6 27.9a12 12 0 0 1 0-7.8v-5.2H5.8a20 20 0 0 0 0 18.2l6.8-5.2Z" />
            <path fill="#EA4335" d="M24 12c3 0 5.6 1 7.7 3l5.8-5.7A19.3 19.3 0 0 0 24 4 20 20 0 0 0 5.8 15l6.8 5.2A12 12 0 0 1 24 12Z" />
          </svg>
          {isSubmitting ? 'Opening Google…' : 'Continue with Google'}
        </button>

        <div className="auth-divider" aria-hidden="true"><span>or use email</span></div>
        <p className="auth-required-note"><span className="auth-required-mark" aria-hidden="true">*</span> Required fields</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignUp && (
            <>
              <label htmlFor="auth-full-name">Full Name <span className="auth-required-mark" aria-hidden="true">*</span></label>
              <input
                id="auth-full-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                required
              />
            </>
          )}
          <label htmlFor="auth-email">Email <span className="auth-required-mark" aria-hidden="true">*</span></label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="auth-password">Password <span className="auth-required-mark" aria-hidden="true">*</span></label>
          <input
            id="auth-password"
            type="password"
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            aria-describedby={isSignUp ? 'auth-password-hint' : undefined}
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {isSignUp && <p className="auth-field-hint" id="auth-password-hint">Use at least 6 characters.</p>}

          {errorMessage && <p className="auth-message auth-error" role="alert">{errorMessage}</p>}
          {successMessage && <p className="auth-message auth-success" role="status">{successMessage}</p>}

          <button
            className="download-link download-link-mac auth-submit"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Working…' : isSignUp ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <div className="auth-modal-footer">
          {isSignUp && (
            <p className="auth-consent">
              By signing up, you agree to our{' '}
              <a href="/terms" target="_blank" rel="noreferrer">Terms of Service</a>
              {' and '}
              <a href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>.
            </p>
          )}
          <p className="auth-mode-prompt">
            <span>{isSignUp ? 'Already have an account?' : 'New to Solvely?'}</span>
            <button className="auth-mode-switch" type="button" onClick={switchMode}>
              {isSignUp ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </div>
      </div>
    </dialog>
  )
}

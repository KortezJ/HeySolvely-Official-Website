import { useState } from 'react'
import { supabase } from '../lib/supabase'

export type AuthMode = 'sign-in' | 'sign-up'

interface AuthModalProps {
  mode: AuthMode
  onClose: () => void
  onModeChange: (mode: AuthMode) => void
  redirectTo?: string
}

export function AuthModal({ mode, onClose, onModeChange, redirectTo }: AuthModalProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const isSignUp = mode === 'sign-up'
  const authRedirectUrl = redirectTo || (
    window.location.pathname === '/desktop-auth'
      ? `${window.location.origin}/desktop-auth`
      : window.location.origin
  )

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (!supabase) {
      setErrorMessage('Authentication is not configured yet. Add the Supabase values to .env.local.')
      return
    }

    setIsSubmitting(true)

    const result = isSignUp
      ? await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: authRedirectUrl },
        })
      : await supabase.auth.signInWithPassword({ email, password })

    setIsSubmitting(false)

    if (result.error) {
      setErrorMessage(result.error.message)
      return
    }

    if (isSignUp && !result.data.session) {
      setSuccessMessage('Account created. Check your email to confirm your account, then sign in.')
      return
    }

    onClose()
  }

  async function handleGoogleSignIn() {
    setErrorMessage('')
    setSuccessMessage('')

    if (!supabase) {
      setErrorMessage('Authentication is not configured yet. Add the Supabase values to .env.local.')
      return
    }

    setIsSubmitting(true)
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: authRedirectUrl,
        skipBrowserRedirect: true,
      },
    })

    if (error) {
      setErrorMessage(error.message)
      setIsSubmitting(false)
      return
    }

    if (data.url) window.location.assign(data.url)
  }

  function switchMode() {
    setErrorMessage('')
    setSuccessMessage('')
    onModeChange(isSignUp ? 'sign-in' : 'sign-up')
  }

  return (
    <div className="auth-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="auth-modal-header">
          <div>
            <p className="auth-eyebrow">HeySolvely</p>
            <h2 id="auth-modal-title">{isSignUp ? 'Create your account' : 'Welcome back'}</h2>
          </div>
          <button className="auth-modal-close" type="button" onClick={onClose} aria-label="Close authentication dialog">
            ×
          </button>
        </div>

        <p className="auth-description">
          {isSignUp ? 'Use one account on the website and desktop app.' : 'Sign in to launch your Solvely desktop workspace.'}
        </p>

        <button className="auth-google" type="button" onClick={() => void handleGoogleSignIn()} disabled={isSubmitting}>
          <span className="auth-google-mark" aria-hidden="true">G</span>
          {isSubmitting ? 'Opening Google…' : 'Continue with Google'}
        </button>

        <div className="auth-divider" aria-hidden="true"><span>or use email</span></div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {errorMessage && <p className="auth-message auth-error" role="alert">{errorMessage}</p>}
          {successMessage && <p className="auth-message auth-success" role="status">{successMessage}</p>}

          <button className="button auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Working…' : isSignUp ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <button className="auth-mode-switch" type="button" onClick={switchMode}>
          {isSignUp ? 'Already have an account? Sign in' : 'New to Solvely? Create an account'}
        </button>
      </section>
    </div>
  )
}

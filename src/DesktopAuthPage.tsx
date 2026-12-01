import { useEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { useSearchParams } from 'react-router-dom'
import { AuthModal, type AuthMode } from './components/AuthModal'
import { isSupabaseConfigured, supabase } from './lib/supabase'

type HandoffState = 'ready' | 'returning' | 'closed' | 'error'

function makeDesktopHandoffUrl(session: Session, protocol: 'heysolvely' | 'heysolvely-dev') {
  const params = new URLSearchParams({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    token_type: session.token_type || 'bearer',
    user_id: session.user.id,
    ...(session.user.email ? { email: session.user.email } : {}),
    ...(Number.isFinite(session.expires_in) ? { expires_in: String(session.expires_in) } : {}),
    ...(Number.isFinite(session.expires_at) ? { expires_at: String(session.expires_at) } : {}),
  })

  return `${protocol}://auth#${params.toString()}`
}

export function DesktopAuthPage() {
  const [searchParams] = useSearchParams()
  const requestedProtocol = searchParams.get('protocol')
  const requestedView: AuthMode = searchParams.get('view') === 'sign-up' ? 'sign-up' : 'sign-in'
  const [modalOpen, setModalOpen] = useState(true)
  const [authMode, setAuthMode] = useState<AuthMode>(requestedView)
  const [state, setState] = useState<HandoffState>('ready')
  const [error, setError] = useState<string | null>(null)
  const handedOff = useRef(false)

  useEffect(() => {
    let mounted = true
    const protocol: 'heysolvely' | 'heysolvely-dev' = requestedProtocol === 'heysolvely'
      ? 'heysolvely'
      : requestedProtocol === 'heysolvely-dev'
        ? 'heysolvely-dev'
        : window.location.protocol === 'https:'
          ? 'heysolvely'
          : 'heysolvely-dev'

    const handoffSession = (session: Session | null) => {
      if (!mounted || handedOff.current || !session?.access_token || !session.refresh_token) return

      handedOff.current = true
      setModalOpen(false)
      setState('returning')

      const handoffUrl = makeDesktopHandoffUrl(session, protocol)
      window.setTimeout(() => {
        if (mounted) window.location.assign(handoffUrl)
      }, 120)
    }

    if (!isSupabaseConfigured || !supabase) {
      setState('error')
      setError('Supabase is not configured for this website environment.')
      return () => {
        mounted = false
      }
    }

    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!mounted) return
      if (sessionError) {
        setState('error')
        setError(sessionError.message)
        return
      }
      handoffSession(data.session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => handoffSession(session), 0)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [requestedProtocol])

  const handleClose = () => {
    setModalOpen(false)
    setState('closed')
  }

  return (
    <main className="desktop-auth-page" aria-live="polite">
      <section className="desktop-auth-page__card">
        <div className="desktop-auth-page__logo">HeySolvely</div>
        <h1>{state === 'returning' ? 'Returning to the desktop app…' : 'Sign in to HeySolvely'}</h1>
        <p>
          {state === 'returning'
            ? 'Your account is connected. You can close this browser tab.'
            : 'Use the same account in your browser and desktop app.'}
        </p>
        {state === 'error' && error ? <div className="auth-message auth-error">{error}</div> : null}
        {state === 'closed' ? (
          <button type="button" className="desktop-auth-page__return" onClick={() => setModalOpen(true)}>
            Continue signing in
          </button>
        ) : null}
      </section>

      {modalOpen && state !== 'returning' && state !== 'error' ? (
        <AuthModal
          mode={authMode}
          onClose={handleClose}
          onModeChange={setAuthMode}
        />
      ) : null}
    </main>
  )
}

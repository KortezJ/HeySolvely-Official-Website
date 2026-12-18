import { useEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { useSearchParams } from 'react-router-dom'
import { AuthModal, type AuthMode } from './components/AuthModal'
import { BrandMark } from './components/BrandMark'
import { isSupabaseConfigured, supabase } from './lib/supabase'

type HandoffState = 'ready' | 'returning' | 'closed' | 'error'
type SessionCheckState = 'checking' | 'ready'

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

export function LegacyDesktopAuthPage() {
  const [searchParams] = useSearchParams()
  const requestedProtocol = searchParams.get('protocol')
  const requestedView: AuthMode = searchParams.get('view') === 'sign-up' ? 'sign-up' : 'sign-in'
  const [modalOpen, setModalOpen] = useState(true)
  const [authMode, setAuthMode] = useState<AuthMode>(requestedView)
  const [state, setState] = useState<HandoffState>('ready')
  const [sessionCheckState, setSessionCheckState] = useState<SessionCheckState>('checking')
  const [error, setError] = useState<string | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [handoffUrl, setHandoffUrl] = useState<string | null>(null)
  const handedOff = useRef(false)
  const handoffTimer = useRef<number | null>(null)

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
      setSession(session)
      setModalOpen(false)
      setState('returning')

      const handoffUrl = makeDesktopHandoffUrl(session, protocol)
      setHandoffUrl(handoffUrl)
      handoffTimer.current = window.setTimeout(() => {
        if (mounted) window.location.assign(handoffUrl)
      }, 120)
    }

    if (!isSupabaseConfigured || !supabase) {
      setSessionCheckState('ready')
      setState('error')
      setError('Supabase is not configured for this website environment.')
      return () => {
        mounted = false
      }
    }

    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!mounted) return
      if (sessionError) {
        setSessionCheckState('ready')
        setState('error')
        setError(sessionError.message)
        return
      }
      setSession(data.session)
      handoffSession(data.session)
      setSessionCheckState('ready')
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (_event === 'INITIAL_SESSION') return
      if (session?.access_token && session.refresh_token) {
        window.setTimeout(() => handoffSession(session), 0)
      } else {
        setSessionCheckState('ready')
      }
    })

    return () => {
      mounted = false
      if (handoffTimer.current !== null) {
        window.clearTimeout(handoffTimer.current)
        handoffTimer.current = null
      }
      subscription.unsubscribe()
    }
  }, [requestedProtocol])

  const handleClose = () => {
    setModalOpen(false)
    setState('closed')
  }

  const handleOpenDesktop = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!handoffUrl) return
    event.preventDefault()
    window.location.assign(handoffUrl)
  }

  const handleSignOut = async () => {
    if (!supabase) return
    if (handoffTimer.current !== null) {
      window.clearTimeout(handoffTimer.current)
      handoffTimer.current = null
    }
    await supabase.auth.signOut()
    handedOff.current = false
    setSession(null)
    setHandoffUrl(null)
    setState('ready')
    setModalOpen(true)
  }

  const accountEmail = session?.user.email || ''
  const accountName = typeof session?.user.user_metadata?.full_name === 'string'
    ? session.user.user_metadata.full_name
    : accountEmail
  const accountInitials = (accountName || 'HS')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const checkingSession = sessionCheckState === 'checking'

  return (
    <main className="desktop-auth-page" aria-live="polite">
      {session ? (
        <header className="desktop-auth-page__account" aria-label="Signed-in account">
          <div className="desktop-auth-page__account-copy">
            <strong>{accountName}</strong>
            {accountEmail && accountEmail !== accountName ? <span>{accountEmail}</span> : null}
            <button type="button" onClick={() => void handleSignOut}>Sign Out</button>
          </div>
          <div className="desktop-auth-page__avatar" aria-hidden="true">{accountInitials}</div>
        </header>
      ) : null}

      <section className="desktop-auth-page__content">
        <BrandMark className="desktop-auth-brand-mark" />
        <h1>
          {state === 'returning'
            ? 'Opening HeySolvely'
            : checkingSession
              ? 'Checking your account'
            : state === 'error'
              ? 'HeySolvely could not open'
              : 'Sign in to HeySolvely'}
        </h1>
        <p>
          {state === 'returning' && handoffUrl ? (
            <>If the app has not opened, <a href={handoffUrl} onClick={handleOpenDesktop}>click here</a>.</>
          ) : checkingSession ? (
            'Looking for an existing HeySolvely session…'
          ) : state === 'error' && error ? (
            error
          ) : state === 'closed' ? (
            'Sign in to launch the desktop app.'
          ) : (
            'Use the same account in your browser and desktop app.'
          )}
        </p>
        {state === 'closed' ? (
          <button type="button" className="desktop-auth-page__return" onClick={() => setModalOpen(true)}>
            Continue signing in
          </button>
        ) : null}
      </section>

      <footer className="desktop-auth-page__download">
        <span>Don’t have HeySolvely yet?</span>
        <a href="/download">Download HeySolvely</a>
      </footer>

      {!checkingSession && modalOpen && state !== 'returning' && state !== 'error' ? (
        <AuthModal
          mode={authMode}
          onClose={handleClose}
          onModeChange={setAuthMode}
        />
      ) : null}
    </main>
  )
}

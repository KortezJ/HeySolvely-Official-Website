import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { AuthModal, type AuthMode } from './AuthModal'
import { SeoNavbar } from './SeoNavbar'

export function SeoNavbarClient() {
  const [session, setSession] = useState<Session | null>(null)
  const [authMode, setAuthMode] = useState<AuthMode | null>(null)

  useEffect(() => {
    if (!supabase) return
    let active = true
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setSession(data.session)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSession(nextSession)
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  return <>
    <SeoNavbar currentPath={window.location.pathname} showDashboard={import.meta.env.DEV} accountEmail={session?.user.email}
      onSignIn={() => setAuthMode('sign-in')}
      onSignOut={() => { if (supabase) void supabase.auth.signOut() }} />
    {authMode && <AuthModal mode={authMode} onClose={() => setAuthMode(null)}
      onModeChange={setAuthMode} redirectTo={window.location.origin + window.location.pathname}
      onAuthenticated={nextSession => { setSession(nextSession); setAuthMode(null) }} />}
  </>
}

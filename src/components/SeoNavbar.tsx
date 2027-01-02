import type { MouseEvent } from 'react'

type SeoNavbarProps = {
  currentPath?: string
  showDashboard?: boolean
  accountEmail?: string | null
  onSignIn?: () => void
  onSignOut?: () => void
}

const links = [
  { label: 'Undetectability', href: '/features/undetectability' },
  { label: 'Features', href: '/#features' },
  { label: 'Test Prep', href: '/test-prep' },
  { label: 'Compare', href: '/compare' },
  { label: 'Pricing', href: '/pricing' },
]

export function SeoNavbar({ currentPath, showDashboard = false, accountEmail, onSignIn, onSignOut }: SeoNavbarProps) {
  const signIn = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onSignIn || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onSignIn()
  }
  const navLinks = links.map(link => (
    <a key={link.href} href={link.href} aria-current={currentPath === link.href ? 'page' : undefined}>
      {link.label}
    </a>
  ))
  const accountLink = accountEmail ? (
    <details className="seo-nav-menu seo-nav-account">
      <summary>Account <span aria-hidden="true">⌄</span></summary>
      <div className="seo-nav-panel">
        <span className="seo-nav-email">{accountEmail}</span>
        {showDashboard && <a href="/dashboard">Dashboard</a>}
        <a href="/pricing">View pricing</a>
        {onSignOut && <button type="button" onClick={onSignOut}>Sign out</button>}
      </div>
    </details>
  ) : <a className="seo-nav-signin" href="/?auth=sign-in" onClick={signIn}>Sign in</a>

  return (
    <header className="seo-nav">
      <a className="seo-skip" href="#main">Skip to content</a>
      <nav className="seo-nav-inner" aria-label="Main navigation">
        <a className="seo-nav-brand" href="/" aria-label="HeySolvely home">
          <img src="/heysolvely-mark.png" alt="" width="22" height="22" />
          <span>HeySolvely</span>
        </a>
        <div className="seo-nav-links">{navLinks}</div>
        <div className="seo-nav-actions">
          <div className="seo-nav-desktop-account">{accountLink}</div>
          <a className="seo-nav-cta" aria-label="Get HeySolvely" href={currentPath === '/download' ? '#download-options' : '/download#download-options'}>
            <span className="seo-nav-cta-full">Get HeySolvely</span>
            <span className="seo-nav-cta-short" aria-hidden="true">Get app</span>
          </a>
          <details className="seo-nav-menu seo-nav-mobile">
            <summary aria-label="Open navigation menu">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 8h16M4 16h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </summary>
            <div className="seo-nav-panel">
              {navLinks}
              {!accountEmail && <a href="/?auth=sign-in" onClick={signIn}>Sign in</a>}
              {accountEmail && <>
                <span className="seo-nav-email">{accountEmail}</span>
                {showDashboard && <a href="/dashboard">Dashboard</a>}
                {onSignOut && <button type="button" onClick={onSignOut}>Sign out</button>}
              </>}
            </div>
          </details>
        </div>
      </nav>
    </header>
  )
}

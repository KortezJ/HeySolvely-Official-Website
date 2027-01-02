import { BrandMark } from './BrandMark.tsx'

function PreviewNavLink({ href, children }: { href: string, children: string }) {
  return (
    <a className="shotbase-nav-button" href={href} style={{ textDecoration: 'none' }}>
      {children}
      <span className="shotbase-chevron-icon" style={{ transform: 'rotate(180deg)' }} aria-hidden="true">
        <svg width="9" height="6" viewBox="0 0 9 6" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="m1 4.5 3.5-3.5L8 4.5" />
        </svg>
      </span>
    </a>
  )
}

export function HomeNavigationPreview() {
  return (
    <header className="shotbase-nav-header" role="banner">
      <div className="shotbase-desktop-nav">
        <div className="shotbase-nav-surface">
          <div className="shotbase-nav-body">
            <div className="shotbase-nav-main-row">
              <a href="/" className="shotbase-brand-link" aria-label="HeySolvely home">
                <BrandMark /><span className="shotbase-brand-text">HeySolvely</span>
              </a>
              <nav className="shotbase-links-group" aria-label="Main navigation">
                <a className="shotbase-nav-link" href="/features/undetectability">Undetectability</a>
                <PreviewNavLink href="/#features">Features</PreviewNavLink>
                <PreviewNavLink href="/test-prep">Test Prep</PreviewNavLink>
                <a className="shotbase-nav-link" href="/pricing">Pricing</a>
                <a className="shotbase-nav-link" href="/blog">Blog</a>
              </nav>
              <div className="shotbase-actions-group">
                <a className="shotbase-text-btn" href="/?auth=sign-in" style={{ textDecoration: 'none' }}>Sign in</a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="shotbase-mobile-nav">
        <div className="shotbase-nav-surface mobile">
          <div className="shotbase-nav-main-row mobile">
            <a href="/" className="shotbase-brand-link" aria-label="HeySolvely home">
              <BrandMark /><span className="shotbase-brand-text">HeySolvely</span>
            </a>
            <details className="home-preview-menu">
              <summary className="shotbase-mobile-toggle" aria-label="Open navigation menu">
                <span className="shotbase-hamburger"><span className="bar top" /><span className="bar bottom" /></span>
              </summary>
              <nav className="shotbase-mobile-drawer" aria-label="Main navigation">
                <a className="shotbase-mobile-link" href="/features/undetectability">Undetectability</a>
                <a className="shotbase-mobile-link" href="/#features">Features</a>
                <a className="shotbase-mobile-link" href="/test-prep">Test Prep</a>
                <a className="shotbase-mobile-link" href="/pricing">Pricing</a>
                <a className="shotbase-mobile-link" href="/blog">Blog</a>
                <a className="shotbase-mobile-link" href="/?auth=sign-in">Sign in</a>
              </nav>
            </details>
          </div>
        </div>
      </div>
    </header>
  )
}

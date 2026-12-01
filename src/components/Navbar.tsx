import React, { useState, useRef, useEffect } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { AuthMode } from './AuthModal'

interface NavbarProps {
  session: Session | null
  onSignOut: () => void
  onAuthClick: (mode: AuthMode) => void
  onLaunchClick: (e: React.MouseEvent<HTMLAnchorElement>) => void
  isLaunching: boolean
}

interface FeatureItem {
  name: string
  title: string
  description: string
  href: string
  bg: string
  hoverBg: string
  badgeBg: string
  icon: React.ReactNode
}

export function Navbar({
  session,
  onSignOut,
  onAuthClick,
  onLaunchClick,
  isLaunching
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [hoveredCard, setHoveredCard] = useState<string | null>(null)

  const navRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const closeTimeoutRef = useRef<number | null>(null)
  const [contentHeight, setContentHeight] = useState<number | undefined>(undefined)

  const clearCloseTimeout = () => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current)
      closeTimeoutRef.current = null
    }
  }

  const handleMouseEnter = () => {
    clearCloseTimeout()
    setIsOpen(true)
  }

  const handleMouseLeave = () => {
    clearCloseTimeout()
    // 150ms buffer matching Shotbase
    closeTimeoutRef.current = window.setTimeout(() => {
      setIsOpen(false)
      setHoveredCard(null)
    }, 150)
  }

  const toggleOpen = () => {
    clearCloseTimeout()
    setIsOpen((prev) => !prev)
  }

  const handleLinkClick = () => {
    clearCloseTimeout()
    setIsOpen(false)
    setMobileMenuOpen(false)
  }

  // Keyboard accessibility: Escape to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearCloseTimeout()
        setIsOpen(false)
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Auto-measure height using ResizeObserver (identical to Shotbase NavSurface)
  useEffect(() => {
    const bodyEl = bodyRef.current
    if (!bodyEl) return

    const measure = () => {
      // 6px padding top + 6px padding bottom = 12px
      setContentHeight(bodyEl.scrollHeight + 12)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(bodyEl)

    return () => {
      observer.disconnect()
    }
  }, [isOpen, mobileMenuOpen])

  const features: FeatureItem[] = [
    {
      name: 'Capture',
      title: 'Instant Capture',
      description: 'Screenshots and exam captures, solved in real-time.',
      href: '#features',
      bg: 'rgba(0, 162, 255, 0.1)',
      hoverBg: 'rgba(0, 162, 255, 0.4)',
      badgeBg: 'rgb(116, 212, 255)',
      icon: (
        <svg width="18" height="15" viewBox="0 0 18.07 14.22" fill="none">
          <path
            d="M 2.481 14.217 L 15.589 14.217 C 17.198 14.217 18.07 13.35 18.07 11.753 L 18.07 4.087 C 18.07 2.49 17.198 1.623 15.589 1.623 L 13.786 1.623 C 13.215 1.623 13.023 1.544 12.639 1.163 L 12.064 0.573 C 11.722 0.225 11.455 0 10.741 0 L 7.329 0 C 6.615 0 6.348 0.225 6.006 0.573 L 5.431 1.163 C 5.047 1.544 4.855 1.623 4.284 1.623 L 2.481 1.623 C 0.872 1.623 0 2.49 0 4.087 L 0 11.753 C 0 13.35 0.872 14.217 2.481 14.217 Z M 9.035 12.167 C 6.641 12.167 4.697 10.223 4.697 7.829 C 4.697 5.435 6.641 3.491 9.035 3.491 C 11.429 3.491 13.373 5.435 13.373 7.829 C 13.373 10.223 11.429 12.167 9.035 12.167 Z"
            fill="#101828"
          />
        </svg>
      )
    },
    {
      name: 'Editor',
      title: 'Step-by-Step AI',
      description: 'Detailed mathematical proofs, reasoning, and solutions.',
      href: '#features',
      bg: 'rgba(255, 162, 0, 0.1)',
      hoverBg: 'rgba(255, 162, 0, 0.4)',
      badgeBg: 'rgb(255, 204, 102)',
      icon: (
        <svg width="18" height="15" viewBox="0 0 24 24" fill="none" stroke="#101828" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
      )
    },
    {
      name: 'Dashboard',
      title: 'Study Vault',
      description: 'Keep every problem, solution, and review set organized.',
      href: '#features',
      bg: 'rgba(0, 255, 72, 0.1)',
      hoverBg: 'rgba(0, 255, 72, 0.3)',
      badgeBg: 'rgb(102, 255, 153)',
      icon: (
        <svg width="18" height="15" viewBox="0 0 24 24" fill="none" stroke="#101828" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </svg>
      )
    },
    {
      name: 'Local AI',
      title: 'Private AI',
      description: 'Runs discreetly and privately in the background on your device.',
      href: '#undetectability',
      bg: 'rgb(40, 40, 65)',
      hoverBg: 'rgb(62, 62, 128)',
      badgeBg: 'rgb(168, 140, 255)',
      icon: (
        <svg width="18" height="15" viewBox="0 0 24 24" fill="none" stroke="#101828" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      )
    },
    {
      name: 'Share',
      title: 'Share & Export',
      description: 'Export solutions to PDF, LaTeX, or share with classmates.',
      href: '#features',
      bg: 'rgba(255, 0, 0, 0.1)',
      hoverBg: 'rgba(255, 0, 0, 0.4)',
      badgeBg: 'rgb(255, 128, 128)',
      icon: (
        <svg width="18" height="15" viewBox="0 0 24 24" fill="none" stroke="#101828" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
          <polyline points="16 6 12 2 8 6" />
          <line x1="12" y1="2" x2="12" y2="15" />
        </svg>
      )
    },
    {
      name: 'Web capture',
      title: 'Universal Helper',
      description: 'Works across Canvas, Blackboard, WebAssign, and desktop apps.',
      href: '#features',
      bg: 'rgba(255, 255, 255, 0.1)',
      hoverBg: 'rgba(255, 255, 255, 0.4)',
      badgeBg: 'rgb(255, 255, 255)',
      icon: (
        <svg width="18" height="15" viewBox="0 0 24 24" fill="none" stroke="#101828" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      )
    }
  ]

  return (
    <header className="shotbase-nav-header" role="banner">
      {/* Desktop Navigation */}
      <div
        className="shotbase-desktop-nav"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div
          ref={navRef}
          className={`shotbase-nav-surface ${isOpen ? 'is-open' : 'is-closed'}`}
          style={{
            height: isOpen ? (contentHeight ? `${contentHeight}px` : 'auto') : '54px'
          }}
        >
          <div ref={bodyRef} className="shotbase-nav-body">
            {/* Top Main Row */}
            <div className="shotbase-nav-main-row">
              {/* Brand Logo */}
              <a href="/" className="shotbase-brand-link" aria-label="Solvely home" onClick={handleLinkClick}>
                <span className="shotbase-brand-icon" aria-hidden="true">
                  <span className="shotbase-brand-letter hs-letter-h">H</span>
                  <span className="shotbase-brand-letter hs-letter-s">S</span>
                </span>
                <span className="shotbase-brand-text">Solvely</span>
              </a>

              {/* Center Menu Links */}
              <nav className="shotbase-links-group" aria-label="Main Navigation">
                <button
                  type="button"
                  className={`shotbase-nav-button ${isOpen ? 'active' : ''}`}
                  onClick={toggleOpen}
                  aria-expanded={isOpen}
                  aria-label="Features"
                >
                  <span>Features</span>
                  <div
                    className="shotbase-chevron-icon"
                    style={{
                      transform: isOpen ? 'rotate(0deg)' : 'rotate(180deg)'
                    }}
                    aria-hidden="true"
                  >
                    <svg width="9" height="6" viewBox="0 0 8.919 5.54" fill="currentColor">
                      <path d="M 0.292 3.754 L 3.559 0.417 C 3.834 0.139 4.135 0 4.462 0 C 4.635 0.003 4.792 0.039 4.934 0.106 C 5.076 0.171 5.219 0.275 5.364 0.417 L 8.623 3.754 C 8.82 3.948 8.919 4.189 8.919 4.476 C 8.919 4.67 8.871 4.848 8.776 5.008 C 8.68 5.168 8.552 5.298 8.391 5.397 C 8.234 5.492 8.06 5.54 7.868 5.54 C 7.572 5.54 7.311 5.423 7.086 5.189 L 4.342 2.319 L 4.601 2.319 L 1.838 5.189 C 1.606 5.423 1.344 5.54 1.051 5.54 C 0.859 5.54 0.683 5.492 0.523 5.397 C 0.366 5.298 0.239 5.168 0.143 5.008 C 0.048 4.848 0 4.67 0 4.476 C 0 4.334 0.023 4.204 0.069 4.087 C 0.119 3.967 0.193 3.856 0.292 3.754 Z" />
                    </svg>
                  </div>
                </button>

                <a href="#pricing" className="shotbase-nav-link" onClick={handleLinkClick}>
                  Pricing
                </a>

                <a href="#undetectability" className="shotbase-nav-link" onClick={handleLinkClick}>
                  FAQ
                </a>
              </nav>

              {/* Right CTA Actions */}
              <div className="shotbase-actions-group">
                {session ? (
                  <button
                    type="button"
                    className="shotbase-text-btn"
                    onClick={() => {
                      handleLinkClick()
                      onSignOut()
                    }}
                  >
                    Sign out
                  </button>
                ) : (
                  <button
                    type="button"
                    className="shotbase-text-btn"
                    onClick={() => {
                      handleLinkClick()
                      onAuthClick('sign-in')
                    }}
                  >
                    Log in
                  </button>
                )}

                <a
                  href="heysolvely://start"
                  className="shotbase-primary-btn"
                  onClick={(e) => {
                    handleLinkClick()
                    onLaunchClick(e)
                  }}
                  aria-label="Get Solvely for Windows"
                >
                  <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor">
                    <path d="M9.11719 3.73438C9.22656 3.73438 9.39583 3.7474 9.625 3.77344C9.85938 3.79427 10.125 3.85156 10.4219 3.94531C10.7188 4.03906 11.0208 4.1901 11.3281 4.39844C11.6354 4.60677 11.9193 4.89844 12.1797 5.27344C12.1536 5.28906 12.0547 5.35938 11.8828 5.48438C11.7161 5.60938 11.526 5.79167 11.3125 6.03125C11.099 6.26562 10.9115 6.5651 10.75 6.92969C10.5938 7.28906 10.5156 7.71875 10.5156 8.21875C10.5156 8.79167 10.6146 9.27604 10.8125 9.67188C11.0156 10.0677 11.25 10.388 11.5156 10.6328C11.7865 10.8776 12.026 11.0573 12.2344 11.1719C12.4479 11.2812 12.5625 11.3385 12.5781 11.3438C12.5729 11.3646 12.5339 11.4818 12.4609 11.6953C12.388 11.9036 12.2734 12.1745 12.1172 12.5078C11.9661 12.8359 11.7682 13.1797 11.5234 13.5391C11.2995 13.8568 11.0677 14.1615 10.8281 14.4531C10.5938 14.7448 10.3359 14.9818 10.0547 15.1641C9.77865 15.3516 9.46615 15.4453 9.11719 15.4453C8.85156 15.4453 8.625 15.4141 8.4375 15.3516C8.25 15.2891 8.07031 15.2161 7.89844 15.1328C7.73177 15.0547 7.54688 14.9844 7.34375 14.9219C7.14062 14.8594 6.88802 14.8281 6.58594 14.8281C6.1901 14.8281 5.85938 14.8776 5.59375 14.9766C5.33333 15.0807 5.08594 15.1849 4.85156 15.2891C4.61719 15.3932 4.34115 15.4453 4.02344 15.4453C3.53906 15.4453 3.11198 15.2552 2.74219 14.875C2.3776 14.4948 2.0026 14.0365 1.61719 13.5C1.32031 13.0729 1.04948 12.5807 0.804688 12.0234C0.559896 11.4661 0.364583 10.875 0.21875 10.25C0.0729167 9.625 0 9 0 8.375C0 7.375 0.190104 6.53125 0.570312 5.84375C0.950521 5.15104 1.4375 4.6276 2.03125 4.27344C2.625 3.91406 3.24219 3.73438 3.88281 3.73438C4.22135 3.73438 4.53906 3.79427 4.83594 3.91406C5.13802 4.03385 5.41927 4.15365 5.67969 4.27344C5.9401 4.38802 6.17708 4.44531 6.39062 4.44531C6.59375 4.44531 6.83333 4.38802 7.10938 4.27344C7.38542 4.15365 7.6901 4.03385 8.02344 3.91406C8.36198 3.79427 8.72656 3.73438 9.11719 3.73438ZM8.57031 2.46875C8.3099 2.78646 7.98177 3.04948 7.58594 3.25781C7.19531 3.46615 6.82552 3.57031 6.47656 3.57031C6.40365 3.57031 6.33333 3.5625 6.26562 3.54688C6.26042 3.52604 6.2526 3.48958 6.24219 3.4375C6.23698 3.38542 6.23438 3.32812 6.23438 3.26562C6.23438 2.86979 6.32031 2.48438 6.49219 2.10938C6.66406 1.73438 6.86198 1.42188 7.08594 1.17188C7.36198 0.84375 7.71094 0.570312 8.13281 0.351562C8.5599 0.132812 8.96875 0.015625 9.35938 0C9.375 0.0885417 9.38281 0.190104 9.38281 0.304688C9.38281 0.705729 9.30729 1.09635 9.15625 1.47656C9.00521 1.85156 8.8099 2.18229 8.57031 2.46875Z" />
                  </svg>
                  <span>{isLaunching ? 'Opening…' : 'Get for Windows'}</span>
                </a>
              </div>
            </div>

            {/* Dropdown Contents Panel */}
            <div className={`shotbase-dropdown-panel ${isOpen ? 'show' : ''}`}>
              <div className="shotbase-dropdown-contents">
                {/* 6 Feature Cards Grid */}
                <div className="shotbase-features-grid">
                  {features.map((item) => (
                    <a
                      key={item.name}
                      href={item.href}
                      className="shotbase-feature-card"
                      style={{
                        backgroundColor:
                          hoveredCard === item.name ? item.hoverBg : item.bg
                      }}
                      onMouseEnter={() => setHoveredCard(item.name)}
                      onMouseLeave={() => setHoveredCard(null)}
                      onClick={handleLinkClick}
                    >
                      <div
                        className="shotbase-feature-badge"
                        style={{ backgroundColor: item.badgeBg }}
                      >
                        {item.icon}
                      </div>
                      <div className="shotbase-feature-info">
                        <div className="shotbase-feature-title">{item.title}</div>
                        <div className="shotbase-feature-desc">{item.description}</div>
                      </div>
                    </a>
                  ))}
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="shotbase-mobile-nav">
        <div className={`shotbase-nav-surface mobile ${mobileMenuOpen ? 'is-open' : 'is-closed'}`}>
          <div className="shotbase-nav-main-row mobile">
            <a href="/" className="shotbase-brand-link" aria-label="Solvely home" onClick={handleLinkClick}>
              <span className="shotbase-brand-icon" aria-hidden="true">
                <span className="shotbase-brand-letter hs-letter-h">H</span>
                <span className="shotbase-brand-letter hs-letter-s">S</span>
              </span>
              <span className="shotbase-brand-text">Solvely</span>
            </a>

            <button
              type="button"
              className="shotbase-mobile-toggle"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              <div className="shotbase-hamburger">
                <span className={`bar top ${mobileMenuOpen ? 'open' : ''}`}></span>
                <span className={`bar bottom ${mobileMenuOpen ? 'open' : ''}`}></span>
              </div>
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="shotbase-mobile-drawer">
              <div className="shotbase-mobile-links">
                <div className="shotbase-mobile-section-label">Features</div>
                {features.map((f) => (
                  <a
                    key={f.name}
                    href={f.href}
                    className="shotbase-mobile-feature-item"
                    onClick={handleLinkClick}
                  >
                    <span className="shotbase-mobile-badge" style={{ backgroundColor: f.badgeBg }}>
                      {f.icon}
                    </span>
                    <div>
                      <div className="title">{f.title}</div>
                      <div className="desc">{f.description}</div>
                    </div>
                  </a>
                ))}

                <hr className="shotbase-mobile-divider" />

                <a href="#pricing" className="shotbase-mobile-link" onClick={handleLinkClick}>
                  Pricing
                </a>
                <a href="#undetectability" className="shotbase-mobile-link" onClick={handleLinkClick}>
                  FAQ
                </a>

                <div className="shotbase-mobile-actions">
                  {session ? (
                    <button
                      type="button"
                      className="shotbase-mobile-btn-secondary"
                      onClick={() => {
                        handleLinkClick()
                        onSignOut()
                      }}
                    >
                      Sign out
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="shotbase-mobile-btn-secondary"
                      onClick={() => {
                        handleLinkClick()
                        onAuthClick('sign-in')
                      }}
                    >
                      Log in
                    </button>
                  )}

                  <a
                    href="heysolvely://start"
                    className="shotbase-primary-btn mobile-full"
                    onClick={(e) => {
                      handleLinkClick()
                      onLaunchClick(e)
                    }}
                  >
                    <span>{isLaunching ? 'Opening…' : 'Get for Windows'}</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

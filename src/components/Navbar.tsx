import React, { useState, useRef, useEffect } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { AuthMode } from './AuthModal'
import { BrandMark } from './BrandMark'

import { examDirectory, examGroups, prepPath } from '../lib/examDirectory'

type NavMenu = 'features' | 'prep'

function ExamLinks() {
  return <div className="nav-exam-links">
    <a className="nav-exam-index" href={prepPath()}>All test prep guides <span aria-hidden="true">→</span></a>
    {examGroups.map(group => <div key={group}>
      <strong>{group}</strong>
      {examDirectory.filter(exam => exam.group === group).map(exam => <a key={exam.slug} href={prepPath(exam.slug)}>{exam.name} prep</a>)}
    </div>)}
  </div>
}

interface NavbarProps {
  session: Session | null
  onSignOut: () => void
  onAuthClick: (mode: AuthMode) => void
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
  onAuthClick
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false)
  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 48)
    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  const [openMenu, setOpenMenu] = useState<NavMenu | null>(null)
  const navRef = useRef<HTMLElement>(null)
  const prepTriggerRef = useRef<HTMLButtonElement>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [hoveredCard, setHoveredCard] = useState<string | null>(null)

  const featuresTriggerRef = useRef<HTMLButtonElement>(null)
  const profileTriggerRef = useRef<HTMLButtonElement>(null)
  const profileMenuRef = useRef<HTMLDivElement>(null)
  const openedByHover = useRef(false)
  const closeTimeoutRef = useRef<number | null>(null)
  const [highlight, setHighlight] = useState({ left: 0, width: 0, visible: false })

  const clearCloseTimeout = () => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current)
      closeTimeoutRef.current = null
    }
  }

  const handleMouseEnter = (menu: NavMenu) => {
    clearCloseTimeout()
    if (openMenu !== menu) openedByHover.current = true
    setOpenMenu(menu)
  }

  const highlightNavItem = (event: React.MouseEvent<HTMLElement>) => {
    const { offsetLeft, offsetWidth } = event.currentTarget
    setHighlight({ left: offsetLeft, width: offsetWidth, visible: true })
  }

  const handleMouseLeave = () => {
    clearCloseTimeout()
    closeTimeoutRef.current = window.setTimeout(() => {
      setOpenMenu(null)
      openedByHover.current = false
      setHoveredCard(null)
    }, 150)
  }

  const toggleOpen = (menu: NavMenu, event: React.MouseEvent<HTMLButtonElement>) => {
    clearCloseTimeout()
    const keepHoverOpen = event.detail > 0 && openedByHover.current
    openedByHover.current = false
    setOpenMenu(previous => keepHoverOpen || previous !== menu ? menu : null)
  }

  const handleLinkClick = () => {
    clearCloseTimeout()
    openedByHover.current = false
    setOpenMenu(null)
    setMobileMenuOpen(false)
    setProfileMenuOpen(false)
  }

  // Keyboard accessibility: Escape to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearCloseTimeout()
        if (document.activeElement?.closest('#features-menu')) {
          featuresTriggerRef.current?.focus()
        }
        if (document.activeElement?.closest('#prep-menu')) prepTriggerRef.current?.focus()
        if (document.activeElement?.closest('#profile-menu')) {
          profileTriggerRef.current?.focus()
        }
        openedByHover.current = false
        setOpenMenu(null)
        setMobileMenuOpen(false)
        setProfileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      clearCloseTimeout()
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  useEffect(() => {
    if (!profileMenuOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Node && !profileMenuRef.current?.contains(target)) {
        setProfileMenuOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [profileMenuOpen])

  useEffect(() => {
    if (!openMenu) return
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) {
        clearCloseTimeout()
        openedByHover.current = false
        setOpenMenu(null)
      }
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [openMenu])

  const features: FeatureItem[] = [
    {
      name: 'Capture',
      title: 'Instant Capture',
      description: 'Capture homework questions or screen content for step-by-step guidance.',
      href: '/features/instant-capture',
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
      description: 'Get a hint or follow the reasoning behind an answer.',
      href: '/features/step-by-step',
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
      title: 'Study History',
      description: 'Revisit past study sessions and explanations.',
      href: '/features/study-vault',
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
      title: 'Undetectability',
      description: 'An overlay designed to stay out of screen shares and recordings.',
      href: '/features/undetectability',
      bg: 'rgba(114, 84, 218, 0.10)',
      hoverBg: 'rgba(114, 84, 218, 0.20)',
      badgeBg: 'rgb(168, 140, 255)',
      icon: (
        <svg width="18" height="15" viewBox="0 0 24 24" fill="none" stroke="#101828" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      )
    },
    {
      name: 'Share',
      title: 'Copy Transcripts',
      description: 'Copy a saved lecture transcript into your notes.',
      href: '/features/share-export',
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
      description: 'Get help in your browser, documents, and desktop apps.',
      href: '/features/universal-helper',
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

  const profileMetadata = session?.user.user_metadata as Record<string, unknown> | undefined
  const metadataName = [profileMetadata?.full_name, profileMetadata?.name].find(
    (value): value is string => typeof value === 'string' && value.trim().length > 0,
  )
  const accountEmail = session?.user.email || ''
  const accountName = metadataName?.trim() || accountEmail || 'Solvely account'
  const accountInitials = accountName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'S'

  const menuTrigger = (menu: NavMenu, label: string, triggerRef: React.RefObject<HTMLButtonElement | null>) => (
    <button
      ref={triggerRef}
      type="button"
      className={`shotbase-nav-button ${openMenu === menu ? 'active' : ''}`}
      onClick={event => toggleOpen(menu, event)}
      onMouseEnter={(event) => {
        highlightNavItem(event)
        handleMouseEnter(menu)
      }}
      onMouseLeave={handleMouseLeave}
      aria-expanded={openMenu === menu}
      aria-controls={menu + '-menu'}
    >
      <span>{label}</span>
      <div
        className="shotbase-chevron-icon"
        style={{
          transform: openMenu === menu ? 'rotate(0deg)' : 'rotate(180deg)'
        }}
        aria-hidden="true"
      >
        <svg width="9" height="6" viewBox="0 0 8.919 5.54" fill="currentColor">
          <path d="M 0.292 3.754 L 3.559 0.417 C 3.834 0.139 4.135 0 4.462 0 C 4.635 0.003 4.792 0.039 4.934 0.106 C 5.076 0.171 5.219 0.275 5.364 0.417 L 8.623 3.754 C 8.82 3.948 8.919 4.189 8.919 4.476 C 8.919 4.67 8.871 4.848 8.776 5.008 C 8.68 5.168 8.552 5.298 8.391 5.397 C 8.234 5.492 8.06 5.54 7.868 5.54 C 7.572 5.54 7.311 5.423 7.086 5.189 L 4.342 2.319 L 4.601 2.319 L 1.838 5.189 C 1.606 5.423 1.344 5.54 1.051 5.54 C 0.859 5.54 0.683 5.492 0.523 5.397 C 0.366 5.298 0.239 5.168 0.143 5.008 C 0.048 4.848 0 4.67 0 4.476 C 0 4.334 0.023 4.204 0.069 4.087 C 0.119 3.967 0.193 3.856 0.292 3.754 Z" />
        </svg>
      </div>
    </button>
  )

  return (
    <header className={`shotbase-nav-header${isScrolled ? ' is-scrolled' : ''}`} role="banner">
      {/* Desktop Navigation */}
      <div
        className="shotbase-desktop-nav"
      >
        <div className="shotbase-nav-surface">
          <div className="shotbase-nav-body">
            {/* Top Main Row */}
            <div className="shotbase-nav-main-row">
              {/* Brand Logo */}
              <a href="/" className="shotbase-brand-link" aria-label="HeySolvely home" onClick={handleLinkClick}>
                <BrandMark />
                <span className="shotbase-brand-text">HeySolvely</span>
              </a>

              {/* Center Menu Links */}
              <nav
                ref={navRef}
                className="shotbase-links-group"
                aria-label="Main Navigation"
                onMouseLeave={() => setHighlight((previous) => ({ ...previous, visible: false }))}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) handleMouseLeave()
                }}
              >
                {openMenu && (
                  <span className="shotbase-dropdown-bridge" aria-hidden="true" onMouseEnter={clearCloseTimeout} onMouseLeave={handleMouseLeave} />
                )}
                <span
                  className="shotbase-nav-highlight"
                  aria-hidden="true"
                  style={{
                    opacity: highlight.visible ? 1 : 0,
                    width: highlight.width,
                    transform: `translateX(${highlight.left}px)`,
                  }}
                />
                <a href="/features/undetectability" className="shotbase-nav-link" onMouseEnter={highlightNavItem} onClick={handleLinkClick}>
                  Undetectability
                </a>
                {menuTrigger('features', 'Features', featuresTriggerRef)}

                {/* Dropdown Contents Panel */}
                <div
                  id="features-menu"
                  className={`shotbase-dropdown-panel ${openMenu === 'features' ? 'show' : ''}`}
                  inert={openMenu !== 'features'}
                  onFocus={clearCloseTimeout}
                  onMouseEnter={() => handleMouseEnter('features')}
                  onMouseLeave={handleMouseLeave}
                >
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

                {menuTrigger('prep', 'Test Prep', prepTriggerRef)}
                <div
                  id="prep-menu"
                  className={`shotbase-dropdown-panel ${openMenu === 'prep' ? 'show' : ''}`}
                  inert={openMenu !== 'prep'}
                  onFocus={clearCloseTimeout}
                  onMouseEnter={() => handleMouseEnter('prep')}
                  onMouseLeave={handleMouseLeave}
                >
                  <ExamLinks />
                </div>
                <a href="/pricing" className="shotbase-nav-link" onMouseEnter={highlightNavItem} onClick={handleLinkClick}>
                  Pricing
                </a>

                <a href="/blog" className="shotbase-nav-link" onMouseEnter={highlightNavItem} onClick={handleLinkClick}>
                  Blog
                </a>
              </nav>

              {/* Right CTA Actions */}
              <div className="shotbase-actions-group">
                {session ? (
                  <div className="shotbase-profile" ref={profileMenuRef}>
                    <button
                      ref={profileTriggerRef}
                      type="button"
                      className="shotbase-profile-trigger"
                      onClick={() => setProfileMenuOpen((previous) => !previous)}
                      aria-label={`Open ${accountName} account menu`}
                      aria-haspopup="menu"
                      aria-expanded={profileMenuOpen}
                      aria-controls="profile-menu"
                    >
                      <span className="shotbase-profile-avatar" aria-hidden="true">{accountInitials}</span>
                      <span className="shotbase-profile-trigger-label">Account</span>
                      <svg className="shotbase-profile-chevron" aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </button>

                    {profileMenuOpen && (
                      <div id="profile-menu" className="shotbase-profile-menu" role="menu" aria-label="Account menu">
                        <div className="shotbase-profile-summary">
                          <span className="shotbase-profile-avatar" aria-hidden="true">{accountInitials}</span>
                          <div className="shotbase-profile-summary-copy">
                            <strong>{accountName}</strong>
                            {accountEmail && <span>{accountEmail}</span>}
                          </div>
                        </div>
                        <div className="shotbase-profile-menu-divider" />
                        {import.meta.env.DEV && (
                          <a href="/dashboard" className="shotbase-profile-menu-item" role="menuitem" onClick={handleLinkClick}>
                            Dashboard
                          </a>
                        )}
                        <a href="/pricing" className="shotbase-profile-menu-item" role="menuitem" onClick={handleLinkClick}>
                          Manage billing
                        </a>
                        <button
                          type="button"
                          className="shotbase-profile-menu-item"
                          role="menuitem"
                          onClick={() => {
                            handleLinkClick()
                            onSignOut()
                          }}
                        >
                          Sign out
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    className="shotbase-text-btn"
                    onClick={() => {
                      handleLinkClick()
                      onAuthClick('sign-in')
                    }}
                  >
                    Sign in
                  </button>
                )}

              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="shotbase-mobile-nav">
        <div className="shotbase-nav-surface mobile">
          <div className="shotbase-nav-main-row mobile">
            <a href="/" className="shotbase-brand-link" aria-label="HeySolvely home" onClick={handleLinkClick}>
              <BrandMark />
              <span className="shotbase-brand-text">HeySolvely</span>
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
                <a href="/features/undetectability" className="shotbase-mobile-link" onClick={handleLinkClick}>
                  Undetectability
                </a>
                <details className="nav-exam-mobile">
                  <summary className="shotbase-mobile-link">Test Prep</summary>
                  <ExamLinks />
                </details>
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

                <a href="/pricing" className="shotbase-mobile-link" onClick={handleLinkClick}>
                  Pricing
                </a>
                <a href="/blog" className="shotbase-mobile-link" onClick={handleLinkClick}>
                  Blog
                </a>

                <div className="shotbase-mobile-actions">
                  {session ? (
                    <div className="shotbase-mobile-account">
                      <div className="shotbase-mobile-account-summary">
                        <span className="shotbase-profile-avatar" aria-hidden="true">{accountInitials}</span>
                        <div className="shotbase-mobile-account-copy">
                          <strong>{accountName}</strong>
                          {accountEmail && <span>{accountEmail}</span>}
                        </div>
                      </div>
                      <a href="/pricing" className="shotbase-mobile-btn-secondary shotbase-mobile-account-link" onClick={handleLinkClick}>
                        Manage billing
                      </a>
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
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="shotbase-mobile-btn-secondary"
                      onClick={() => {
                        handleLinkClick()
                        onAuthClick('sign-in')
                      }}
                    >
                      Sign in
                    </button>
                  )}

                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

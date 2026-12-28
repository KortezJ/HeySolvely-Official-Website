import { ScreenHelpAnimation, TranscriptionAnimation } from './components/FeatureAnimations'
import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import AppleIcon from './AppleIcon'
import Microsoft from './MicrosoftIcon'
import { AuthModal, type AuthMode } from './components/AuthModal'
import { Navbar } from './components/Navbar'
import { BrandMark } from './components/BrandMark'
import { BrushRevealWord } from './components/BrushRevealWord'
import { PricingContent } from './components/PricingContent'
import { DownloadLinkForm } from './components/DownloadLinkForm'
import { EmbeddedOnboarding } from './components/EmbeddedOnboarding'
import { supabase } from './lib/supabase'
import { DESKTOP_DOWNLOAD_URL, MAC_DOWNLOAD_URL } from './lib/desktopDownload'
import { getOnboardingProfile } from './lib/onboarding'

const heroTitle = '#1 Invisible AI Tutor That Sees, Solves, and Explains'
const heroTitleParts = [...heroTitle.matchAll(/\S+|\s+/g)]

type DownloadPlatform = 'windows' | 'mac' | 'mobile' | 'other'

function detectDownloadPlatform(): DownloadPlatform {
  if (typeof window === 'undefined') return 'other'

  const userAgentData = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData
  const platform = userAgentData?.platform || navigator.platform || navigator.userAgent

  if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.matchMedia('(max-width: 768px)').matches) {
    return 'mobile'
  }

  if (/Mac/i.test(platform)) return 'mac'
  if (/Win/i.test(platform)) return 'windows'
  return 'other'
}

export function Hero({ showPricing = false }: { showPricing?: boolean }) {
  const navigate = useNavigate()
  const localOnboardingPreview = import.meta.env.DEV && new URLSearchParams(window.location.search).get('test') === '1'
  const [downloadPlatform] = useState<DownloadPlatform>(detectDownloadPlatform)
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [authMode, setAuthMode] = useState<AuthMode | null>(() => {
    const requestedAuth = new URLSearchParams(window.location.search).get('auth')
    return requestedAuth === 'sign-in' || requestedAuth === 'sign-up' ? requestedAuth : null
  })
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(localOnboardingPreview)
  const [onboardingPreview, setOnboardingPreview] = useState(localOnboardingPreview)
  const landingPageRef = useRef<HTMLDivElement>(null)
  const showDownloadInstructions = (event: React.MouseEvent<HTMLAnchorElement>, platform: 'windows' | 'mac') => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    // Let the browser activate the download link before navigating within the same document.
    window.setTimeout(() => {
      navigate(`/download?platform=${platform}`, { state: { downloadRequested: platform } })
    }, 0)
  }


  // School logos are individual peelable stickers, matching the Framer reference.
  const schoolStickers = [
    { name: "UC Berkeley", logoImg: "/school-logos/UC-Berkeley-500x281.png" },
    { name: "Stanford", logoImg: "/school-logos/Logo-Stanford-University-500x281.png" },
    { name: "Harvard", logoImg: "/school-logos/Harvard-University-Logo-PNG-500x220.png" },
    { name: "University of Michigan", logoImg: "/school-logos/University-of-Michigan-Logo-500x281.png" },
    { name: "Cornell", logoImg: "/school-logos/Cornell-University-Logo-500x281.png" },
    { name: "Duke", logoImg: "/school-logos/Duke-University-Logo-PNG-500x281.png" },
    { name: "Georgia Tech", logoImg: "/school-logos/Georgia-Institute-of-Technology-Logo-500x281.png" },
    { name: "NYU", logoImg: "/school-logos/NYU-Logo-500x281.png" },
    { name: "UPenn", logoImg: "/school-logos/University-of-Pennsylvania-Logo-500x281.png" }
  ]

  const [stickerOffsets, setStickerOffsets] = useState<Record<number, { x: number; y: number }>>({})
  const [activeSticker, setActiveSticker] = useState<number | null>(null)
  const [detachedSticker, setDetachedSticker] = useState<number | null>(null)
  const stickerDragRef = useRef<{ index: number; originX: number; originY: number } | null>(null)

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true)
      return
    }

    let isMounted = true

    const syncSession = async (nextSession: Session | null) => {
      if (!isMounted) return
      setSession(nextSession)
      setAuthReady(true)

      if (!nextSession) return

      const { data: profile, error } = await getOnboardingProfile(nextSession.user.id)
      if (!isMounted || error || profile?.onboarding_completed === true) return

      setOnboardingPreview(false)
      setAuthMode(null)
      setShowOnboarding(true)
    }

    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) console.error('Unable to restore the HeySolvely session.', error)
      void syncSession(data.session)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      window.setTimeout(() => void syncSession(nextSession), 0)
    })

    return () => {
      isMounted = false
      authListener.subscription.unsubscribe()
    }
  }, [showPricing])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return

    const targets = landingPageRef.current?.querySelectorAll<HTMLElement>('[data-scroll-reveal]')
    if (!targets) return

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.setAttribute('data-scroll-reveal', 'shown')
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -5% 0px' })

    for (const target of targets) {
      if (target.getBoundingClientRect().top < window.innerHeight) continue
      target.dataset.scrollReveal = 'pending'
      observer.observe(target)
    }

    return () => {
      observer.disconnect()
      for (const target of targets) target.dataset.scrollReveal = ''
    }
  }, [])

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index)
  }

  const clearStickerOffset = (index: number) => {
    setStickerOffsets((previous) => {
      if (!(index in previous)) return previous
      const next = { ...previous }
      delete next[index]
      return next
    })
  }

  const settleSticker = (index: number, offset: { x: number; y: number }) => {
    stickerDragRef.current = null

    if (Math.hypot(offset.x, offset.y) > 64) {
      setDetachedSticker(index)
      window.setTimeout(() => {
        clearStickerOffset(index)
        setDetachedSticker(null)
        setActiveSticker(null)
      }, 420)
      return
    }

    clearStickerOffset(index)
    setActiveSticker(null)
  }

  const handleStickerPointerDown = (event: React.PointerEvent<HTMLButtonElement>, index: number) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    stickerDragRef.current = { index, originX: event.clientX, originY: event.clientY }
    setActiveSticker(index)
  }

  const handleStickerPointerMove = (event: React.PointerEvent<HTMLButtonElement>, index: number) => {
    const drag = stickerDragRef.current
    if (!drag || drag.index !== index) return

    setStickerOffsets((previous) => ({
      ...previous,
      [index]: {
        x: event.clientX - drag.originX,
        y: event.clientY - drag.originY
      }
    }))
  }

  const handleStickerPointerUp = (event: React.PointerEvent<HTMLButtonElement>, index: number) => {
    const drag = stickerDragRef.current
    if (!drag || drag.index !== index) return

    // Use the pointer's final coordinates instead of React state so the last
    // pointermove is included even when release happens in the same frame.
    const offset = {
      x: event.clientX - drag.originX,
      y: event.clientY - drag.originY
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    settleSticker(index, offset)
  }

  const handleStickerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      clearStickerOffset(index)
      setDetachedSticker(null)
      setActiveSticker(null)
      return
    }

    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault()
      setActiveSticker(index)
      setDetachedSticker(index)
      window.setTimeout(() => {
        clearStickerOffset(index)
        setDetachedSticker(null)
        setActiveSticker(null)
      }, 420)
      return
    }

    const keyOffset = {
      ArrowUp: { x: 0, y: -18 },
      ArrowDown: { x: 0, y: 18 },
      ArrowLeft: { x: -18, y: 0 },
      ArrowRight: { x: 18, y: 0 }
    }[event.key]

    if (!keyOffset) return
    event.preventDefault()
    setActiveSticker(index)
    setStickerOffsets((previous) => {
      const current = previous[index] ?? { x: 0, y: 0 }
      return {
        ...previous,
        [index]: { x: current.x + keyOffset.x, y: current.y + keyOffset.y }
      }
    })
  }

  async function signOut() {
    if (!supabase) return
    await supabase.auth.signOut()
  }

  function handleAuthenticated(nextSession: Session) {
    setSession(nextSession)
    setAuthMode(null)
    setOnboardingPreview(false)
    setShowOnboarding(true)
  }

  function finishEmbeddedOnboarding() {
    setShowOnboarding(false)
    setOnboardingPreview(false)
  }

  const faqs = [
    {
      question: "How does Solvely work during study and learning sessions?",
      answer: "HeySolvely operates seamlessly in the background, providing instant step-by-step guidance, explanations, and insights whenever you need clarity."
    },
    {
      question: "Can Solvely help across different subjects and complex problems?",
      answer: "Use it for homework, class notes, research, coding, and other material on your screen. Solvely can explain, summarize, or help you work through what you capture, but you should check important answers."
    },
    {
      question: "Is there a free trial or demo available?",
      answer: "We offer an interactive demo and a free tier so you can experience Solvely's real-time assistance right away."
    },
    {
      question: "What security and data privacy standards are supported?",
      answer: "When you ask for help, the screen content you submit is sent to our AI processing provider. HeySolvely records usage counts and outcomes for quotas and support; it does not save your submitted screenshots, prompts, or generated answers in its usage history. Avoid capturing sensitive personal information."
    }
  ]
  return (
    <div className="landing-page" ref={landingPageRef}>
      {/* Shotbase Sized and Shaped Floating Navbar with Smooth Spring Dropdown */}
      <Navbar
        session={session}
        onSignOut={() => void signOut()}
        onAuthClick={(mode) => {
          setOnboardingPreview(false)
          setAuthMode(mode)
        }}
      />

      {import.meta.env.DEV && (
        <button
          className="onboarding-test-button"
          data-testid="test-onboarding-flow"
          type="button"
          onClick={() => {
            setAuthMode(null)
            setOnboardingPreview(true)
            setShowOnboarding(true)
          }}
        >
          Test onboarding flow
        </button>
      )}

      {showPricing ? <PricingContent accessToken={session?.access_token} onSignIn={() => setAuthMode('sign-in')} /> : <>
      {/* Main Hero Section with Cluely Gradient & Background */}
      <section className="hero-section landing-hero">
        <div className="hero-content">
          <h1 className="hero-title" aria-label={heroTitle}>
            {heroTitleParts.map(({ 0: part, index: offset = 0 }) => {
              if (part === ' ') return part
              if (part === 'Invisible') return <BrushRevealWord key={offset} word={part} offset={offset} />
              return (
                <span className="hero-title-word" aria-hidden="true" key={offset}>
                  {Array.from(part, (character, index) => (
                    <span
                      className="hero-title-letter"
                      key={index}
                      style={{ animationDelay: `${160 + (offset + index) * 15}ms` }}
                    >
                      {character}
                    </span>
                  ))}
                </span>
              )
            })}
          </h1>

          <hr className="hero-divider" aria-hidden="true" />

          <p className="hero-subtitle">
            <span>Solvely gives real-time answers,</span>{' '}
            <span className="hero-subtitle-keep">step-by-step solutions,</span>{' '}
            <span>and clear explanations</span>
            <br className="hero-subtitle-break" />{' '}
            <span>{'for\u00a0homework and exam prep,'}</span>{' '}
            <span className="hero-subtitle-keep">all while completely undetectable.</span>
          </p>

          <div className="hero-actions">
            {downloadPlatform !== 'mac' && downloadPlatform !== 'mobile' ? (
              <a
                href={DESKTOP_DOWNLOAD_URL}
                download="HeySolvely-Setup.exe"
                onClick={(event) => showDownloadInstructions(event, 'windows')}
                className="download-link hero-desktop-download-link"
                aria-label="Download HeySolvely for Windows"
              >
                <Microsoft aria-hidden="true" />
                <span>Get for Windows</span>
              </a>
            ) : null}
            {downloadPlatform === 'mac' && MAC_DOWNLOAD_URL ? (
              <a
                href={MAC_DOWNLOAD_URL}
                download="HeySolvely-macOS.dmg"
                onClick={(event) => showDownloadInstructions(event, 'mac')}
                className="download-link download-link-mac hero-desktop-download-link"
                aria-label="Download HeySolvely for Mac"
              >
                <AppleIcon />
                <span>Get for Mac</span>
              </a>
            ) : null}
            <DownloadLinkForm
              authReady={authReady}
              session={session}
              onAuthRequest={setAuthMode}
            />
          </div>
        </div>

        <section id="homework-demo" className="demo-container-wrapper" aria-label="Solvely demo video">
          <div className="hero-homework-demo">
            <video
              id="homework-demo-video"
              className="demo-video"
              aria-label="Solvely product demo"
              width={1920}
              height={1004}
              autoPlay
              muted
              playsInline
              loop
            >
              <source src="/hero-demo.mp4?v=3" type="video/mp4" />
            </video>
          </div>
        </section>
      </section>

      {/* Product Overview Section */}
      <section id="features" className="product-section">
        <div className="product-container">
          {/* Section Header directly above the container */}
          <div className="product-header" data-scroll-reveal="">
            <h2 className="product-title">
              How Solvely helps you study smarter
            </h2>
          </div>

          <div className="bento-grid">
            <div className="bento-card bento-card-half showcase-card" data-scroll-reveal="">
              <div className="bento-card-copy">
                <h3>Solvely <span className="bento-card-accent">listens</span> while you learn</h3>
                <p>Turn lectures and study sessions into organized notes you can revisit later.</p>
              </div>
              <TranscriptionAnimation />
            </div>
            <div className="bento-card bento-card-half showcase-card" data-scroll-reveal="">
              <div className="bento-card-copy">
                <h3>Solvely <span className="bento-card-accent">helps</span> when you’re stuck</h3>
                <p>Press {downloadPlatform === 'mac' ? '⌘ + Enter' : downloadPlatform === 'windows' ? 'Ctrl + Enter' : '⌘ + Enter on Mac or Ctrl + Enter on Windows'} for a clear explanation. Shortcut can be customized in settings.</p>
              </div>
              <ScreenHelpAnimation />
            </div>
            <div className="bento-card bento-card-half showcase-card privacy-feature-card" data-scroll-reveal="">
              <div className="bento-card-copy">
                <h3>Solvely stays <span className="bento-card-accent">out of sight</span></h3>
                <p>The overlay is designed to stay out of screen shares and recordings while you work.</p>
              </div>
              <div className="privacy-feature-visual" aria-hidden="true">
                <div className="privacy-feature-window"><span className="privacy-feature-label">YOUR SCREEN</span><div className="privacy-feature-lines"><i /><i /><i /></div><div className="privacy-feature-overlay"><strong>Solvely</strong><span>Here when you need help.</span></div></div>
                <div className="privacy-feature-window shared"><span className="privacy-feature-label">SHARED SCREEN</span><div className="privacy-feature-lines"><i /><i /><i /></div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase / Deep Dive Section (Hidden) */}
      {/* 
      <section id="about" className="feature-section">
        <div className="feature-container">
          <div className="feature-header">
            <h2 className="product-title">Everything you need in one workspace</h2>
            <p className="product-description">
              A dedicated canvas engineered to showcase detailed product views, analytics dashboards, or interactive feature demos.
            </p>
          </div>

          <div className="feature-card-wrapper">
            <div className="feature-empty-container">
            </div>
          </div>
        </div>
      </section>
      */}

      {/* How does it work (Step 1, 2, 3) Section */}
      <section id="how-it-works" className="how-it-works-section" hidden>
        <div className="how-it-works-container">
          <div className="how-it-works-header" data-scroll-reveal="">
            <h2 className="how-it-works-title">
              How it works when you need it
            </h2>
          </div>

          {/* 3 Step Cards Grid */}
          <div className="how-it-works-grid">
            {/* Step 1 */}
            <div className="how-step-item" data-scroll-reveal="">
              <div className="how-step-box how-step-transcript">
                <img src="/transcript-preview.png" alt="HeySolvely transcribing a video in the overlay" />
              </div>
              <div className="how-step-meta">
                <h3 className="how-step-title">Transcription Mode</h3>
                <p className="how-step-desc">
                  Turn lectures, meetings, or study sessions into organized notes with real-time transcription you can review, search, and use later.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="how-step-item" data-scroll-reveal="">
              <div className="how-step-box" aria-hidden="true">
                <div className="demo-panel screen-demo">
                  <div className="demo-panel-header"><span>Practice question</span><span>•••</span></div>
                  <p className="demo-question">What is the derivative of x²?</p>
                  <div className="demo-answer"><span className="demo-label">SOLVELY</span><strong>Let’s work through it.</strong><p>Using the power rule, bring the exponent down and subtract one.</p><b>f′(x) = 2x</b></div>
                </div>
              </div>
              <div className="how-step-meta">
                <h3 className="how-step-title">Live Screen Help</h3>
                <p className="how-step-desc">
                  Capture a question from your screen and get a clear answer, helpful hint, or step-by-step explanation while you work.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="how-step-item" data-scroll-reveal="">
              <div className="how-step-box" aria-hidden="true">
                <div className="privacy-demo">
                  <div className="privacy-view"><span className="privacy-label">YOUR VIEW</span><div className="privacy-window"><div className="demo-panel-header"><span>Study session</span><span>•••</span></div><div className="privacy-lines"><i /><i /><i /></div><div className="privacy-assistant"><strong>Solvely</strong><span>Let’s break it down.</span></div></div></div>
                  <div className="privacy-view"><span className="privacy-label">SHARED SCREEN</span><div className="privacy-window"><div className="demo-panel-header"><span>Study session</span><span>•••</span></div><div className="privacy-lines"><i /><i /><i /></div></div></div>
                </div>
              </div>
              <div className="how-step-meta" id="undetectability">
                <h3 className="how-step-title">Undetectability</h3>
                <p className="how-step-desc">
                  Solvely stays quiet and out of the way on your screen, keeping your workflow private while you focus on learning and getting things done.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ratings & Testimonials Section */}
      <section id="reviews" className="testimonials-section">
        {/* Soft rounded Bauhaus 5-star SVG definition */}
        <svg style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }} aria-hidden="true">
          <defs>
            <filter id="bauhaus-star-shadow" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#d97706" floodOpacity="0.25" />
            </filter>
            <g id="bauhaus-star">
              <path
                d="M19.048 8.6497L16.9479 10.4618C15.8188 11.4362 15.3254 12.9578 15.6681 14.4093L16.3101 17.1284C16.3763 17.4043 16.3592 17.6935 16.2611 17.9597C16.163 18.2258 15.9882 18.4569 15.7588 18.6238C15.5294 18.7906 15.2557 18.8858 14.9723 18.8971C14.6888 18.9085 14.4084 18.8356 14.1664 18.6877L11.8435 17.2581C10.5581 16.467 8.9369 16.4668 7.6513 17.2576L5.3262 18.6877C5.0842 18.8348 4.8041 18.907 4.5212 18.8952C4.2382 18.8834 3.9651 18.7881 3.7362 18.6214C3.5073 18.4547 3.3328 18.224 3.2347 17.9583C3.1367 17.6927 3.1194 17.4039 3.1851 17.1284L3.829 14.411C4.1732 12.9587 3.68 11.4355 2.55 10.4604L0.4516 8.6497C0.2375 8.4646 0.0826 8.2206 0.0064 7.9481C-0.0699 7.6755 -0.0641 7.3866 0.0229 7.1173C0.1099 6.848 0.2743 6.6103 0.4956 6.4339C0.7168 6.2574 0.9852 6.1501 1.2671 6.1253L3.9894 5.9057C5.4871 5.7849 6.7907 4.8349 7.3645 3.4462L8.4211 0.8893C8.5289 0.6267 8.7124 0.402 8.9482 0.2439C9.184 0.0857 9.4615 0.0013 9.7454 0.0013C10.0293 0.0013 10.3068 0.0857 10.5427 0.2439C10.7785 0.402 10.9619 0.6267 11.0697 0.8893L12.1256 3.4457C12.6993 4.8347 14.0031 5.7849 15.501 5.9057L18.2229 6.1253C18.5053 6.1492 18.7745 6.2559 18.9965 6.4321C19.2186 6.6083 19.3838 6.8461 19.4713 7.1157C19.5589 7.3853 19.5649 7.6748 19.4887 7.9478C19.4124 8.2208 19.2573 8.4653 19.0427 8.6506L19.048 8.6497Z"
                fill="#f59e0b"
                filter="url(#bauhaus-star-shadow)"
              />
            </g>
          </defs>
        </svg>

        <div className="testimonials-container">
          <div className="testimonials-header" data-scroll-reveal="">
            {/* Bauhaus 5 Stars above the title */}
            <div className="rating-standalone-stars" aria-label="5 out of 5 stars">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="bauhaus-star-icon" viewBox="0 0 20 20">
                  <use href="#bauhaus-star" />
                </svg>
              ))}
            </div>

            <h2 className="testimonials-title">Real Results from Real Students</h2>
          </div>

          {/* 3-Column Spaced Testimonials Grid matching reference image */}
          <div className="testimonials-grid-wrapper">
            <div className="testimonials-grid">
              {[
                {
                  badge: "Cut study time by 50%",
                  quote: "“Solvely cut my problem-solving time in half. Instead of getting stuck on complex calculus steps, it walks me through the exact logic without skipping details.”",
                  author: "Sarah Chen",
                  role: "CS & Math Undergrad",
                  school: "UC Berkeley"
                },
                {
                  badge: "Passed technical interview",
                  quote: "“The subtle, distraction-free workflow is unmatched. It feels like having a private senior engineer sitting right beside you during intense prep sessions.”",
                  author: "Marcus Keller",
                  role: "Machine Learning Engineer",
                  school: "Carnegie Mellon"
                },
                {
                  badge: "3 published papers",
                  quote: "“Essential for prepping technical exams and research proposals. The step breakdown is remarkably crisp, accurate, and easy to follow.”",
                  author: "Elena Patel",
                  role: "PhD Researcher",
                  school: "Stanford University"
                },
                {
                  badge: "Aced Organic Chemistry",
                  quote: "“Mechanism synthesis was impossible for me until Solvely. It broke down electron flow and reaction intermediates intuitively in real-time.”",
                  author: "David Zhao",
                  role: "Pre-Med Student",
                  school: "Johns Hopkins"
                },
                {
                  badge: "Solved 120+ LeetCode problems",
                  quote: "“Instead of checking solutions and spoiling answers, Solvely hints at dynamic programming patterns that actually stick in your brain.”",
                  author: "Amina Al-Mansoor",
                  role: "Software Engineering Intern",
                  school: "Harvard University"
                },
                {
                  badge: "Top 5% in Physics Olympiad",
                  quote: "“The vector mechanics derivations are crystal clear. You get immediate conceptual clarity without getting bogged down in messy algebra.”",
                  author: "Lucas Lindqvist",
                  role: "Applied Physics Major",
                  school: "MIT"
                }
              ].map((item, idx) => (
                <div key={idx} className="testimonial-card" data-scroll-reveal="">
                  <div className="testimonial-card-top">
                    <span className="result-badge">{item.badge}</span>
                  </div>
                  <p className="testimonial-quote">{item.quote}</p>
                  <div className="testimonial-author">
                    <div className="testimonial-meta">
                      <span className="testimonial-name">{item.author}</span>
                      <span className="testimonial-role">{item.role} · {item.school}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Peelable school-logo stickers */}
    <div className="school-slider-section school-sticker-section" hidden>
            <div
              className="school-sticker-board"
              role="group"
              aria-label="Universities where students use Solvely"
            >
              {schoolStickers.map((school, stickerIdx) => {
                const offset = stickerOffsets[stickerIdx] ?? { x: 0, y: 0 }
                const isActive = activeSticker === stickerIdx
                const isDetached = detachedSticker === stickerIdx
                return (
                  <button
                    key={school.name}
                    type="button"
                    className={`school-sticker school-sticker-${stickerIdx + 1}${isActive ? ' is-dragging' : ''}${isDetached ? ' is-detached' : ''}`}
                    style={{
                      '--drag-x': `${offset.x}px`,
                      '--drag-y': `${offset.y}px`
                    } as React.CSSProperties}
                    aria-label={`Peel ${school.name} sticker`}
                    onPointerDown={(event) => handleStickerPointerDown(event, stickerIdx)}
                    onPointerMove={(event) => handleStickerPointerMove(event, stickerIdx)}
                    onPointerUp={(event) => handleStickerPointerUp(event, stickerIdx)}
                    onPointerCancel={() => {
                      stickerDragRef.current = null
                      clearStickerOffset(stickerIdx)
                      setActiveSticker(null)
                    }}
                    onKeyDown={(event) => handleStickerKeyDown(event, stickerIdx)}
                  >
                    <img
                      src={school.logoImg}
                      alt={school.name}
                      className="school-sticker-img"
                      loading="lazy"
                    />
                    <span className="school-sticker-peel" aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section (Cluely Layout) */}
      <section id="faq" className="faq-section">
        <div className="faq-container">
          <div className="faq-header" data-scroll-reveal="">
            <h2 className="faq-title">Frequently asked questions</h2>
          </div>

          <div className="faq-list" data-scroll-reveal="">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index
              return (
                <div
                  key={index}
                  className={`faq-item ${isOpen ? 'open' : ''}`}
                >
                  <button
                    type="button"
                    className="faq-trigger"
                    onClick={() => toggleFaq(index)}
                    aria-expanded={isOpen}
                  >
                    <span className="faq-q">{faq.question}</span>
                    <svg
                      className="faq-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                  </button>

                  <div className="faq-a-wrap">
                    <div className="faq-a-clip">
                      <p className="faq-a">{faq.answer}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      </>}

      {/* Footer Section with Smooth White Blend & Social SVG Icons */}
      <footer className="cluely-footer">
        {/* Soft gradient blend transition from white into footer */}
        <div className="cluely-footer-gradient-blend" aria-hidden="true"></div>

        <div className="cluely-footer-container">
          <div className="cluely-footer-content">
            {/* Left Brand Column */}
            <div className="cluely-footer-brand">
              <a href="/" className="brand-logo footer-logo" aria-label="HeySolvely home">
                <BrandMark />
                <span><span>Hey</span><span className="wl-brand-name-accent">Solvely</span></span>
              </a>
            </div>

            {/* Right Nav Links Columns */}
            <div className="cluely-links-grid">
              <div className="cluely-col">
                <h4 className="cluely-col-heading">Product</h4>
                <ul className="cluely-link-list">
                  <li><a href="/" className="cluely-link">Overview</a></li>
                  <li><a href="/#features" className="cluely-link">Features</a></li>
                  <li><a href="/#features" className="cluely-link">How it helps</a></li>
                  <li><a href="/pricing" className="cluely-link">Pricing</a></li>
                </ul>
              </div>

              <div className="cluely-col">
                <h4 className="cluely-col-heading">Resources</h4>
                <ul className="cluely-link-list">
                  <li><a href="/#faq" className="cluely-link">FAQ</a></li>
                  <li><a href="/test-prep" className="cluely-link">Test prep guides</a></li>
                  <li><a href="#" className="cluely-link">Documentation</a></li>
                  <li><a href="/compare" className="cluely-link">Compare study tools</a></li>
                  <li><a href="/blog" className="cluely-link">Blog</a></li>
                </ul>
              </div>

              <div className="cluely-col">
                <h4 className="cluely-col-heading">Support</h4>
                <ul className="cluely-link-list">
                  <li><a href="/refund-request" className="cluely-link">Request a refund review</a></li>
                  <li><a href="mailto:support@heysolvely.com" className="cluely-link">Email support</a></li>
                  <li><a href="/pricing" className="cluely-link">Plans and billing</a></li>
                </ul>
              </div>

              <div className="cluely-col">
                <h4 className="cluely-col-heading">Legal</h4>
                <ul className="cluely-link-list">
                  <li><a href="/privacy" className="cluely-link">Privacy Policy</a></li>
                  <li><a href="/terms" className="cluely-link">Terms of Service</a></li>
                  <li><a href="/billing-policy" className="cluely-link">Billing &amp; Refunds</a></li>
                  <li><a href="/security" className="cluely-link">Security</a></li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Bar with In-Depth Cluely Divider, Copyright & Social SVG Icons */}
          <div className="cluely-footer-bottom">
            <div className="cluely-depth-line" aria-hidden="true"></div>
            <p>© {new Date().getFullYear()} HeySolvely. All rights reserved.</p>
            <div className="cluely-social-links">
              {/* YouTube Icon */}
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="social-icon-btn" aria-label="YouTube">
                <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>

              {/* TikTok Icon */}
              <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="social-icon-btn" aria-label="TikTok">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298 0 .59.043.87.126V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.47 6.27 6.27 0 0 0 1.94-4.52V8.92a8.27 8.27 0 0 0 4.83 1.56v-3.48a4.84 4.84 0 0 1-1-.31z" />
                </svg>
              </a>

              {/* Instagram Icon */}
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-icon-btn" aria-label="Instagram">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>

              {/* Facebook Icon */}
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-icon-btn" aria-label="Facebook">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Large bottom bleed brand signature */}
          <div className="cluely-huge-brand-wrapper">
            <div className="cluely-huge-brand-text">
              HeySolvely
            </div>
          </div>
        </div>
      </footer>

      {showOnboarding && (
        <EmbeddedOnboarding
          session={session}
          previewMode={onboardingPreview}
          onComplete={finishEmbeddedOnboarding}
        />
      )}

      {authMode && !showOnboarding && (
        <AuthModal
          mode={authMode}
          redirectTo={`${window.location.origin}${showPricing ? '/pricing' : '/'}`}
          onAuthenticated={handleAuthenticated}
          onClose={() => {
            setAuthMode(null)
          }}
          onModeChange={setAuthMode}
        />
      )}
    </div>
  )
}

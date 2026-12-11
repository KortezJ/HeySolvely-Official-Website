import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AuthModal, type AuthMode } from './AuthModal'
import { Navbar } from './Navbar'
import { supabase } from '../lib/supabase'
import './FeatureDetailPage.css'

export interface FeaturePageContent {
  slug: string
  eyebrow: string
  title: string
  description: string
  detailHeading: string
  detail: string
  highlights: string[]
  steps: Array<{ title: string; description: string }>
  visualLabel: string
  visualValue: string
  visualSecondary: string
  seoTitle: string
  seoDescription: string
}

export const featurePages: FeaturePageContent[] = [
  {
    slug: 'instant-capture',
    eyebrow: 'Instant Capture',
    title: 'Capture the question. Keep working.',
    description: 'Bring the problem you are already looking at into Solvely without leaving the page, switching tabs, or rewriting the question by hand.',
    detailHeading: 'A faster path from stuck to clear.',
    detail: 'Use the on-screen capture workflow when a question slows you down. Solvely reads the problem in context, then gives you a clear starting point so you can keep your attention on the work in front of you.',
    highlights: ['Capture a question from your screen', 'Keep the original context visible', 'Move from a result to an explanation'],
    steps: [
      { title: 'Frame the question', description: 'Select the part of the screen you want help understanding.' },
      { title: 'Review the response', description: 'See the result, the relevant steps, and the reasoning behind them.' },
      { title: 'Keep going', description: 'Return to your assignment with a clearer next step instead of another tab.' },
    ],
    visualLabel: 'Question captured',
    visualValue: '3x + 7 = 22',
    visualSecondary: 'Step-by-step answer ready',
    seoTitle: 'Instant Screen Capture for Homework Help | Solvely',
    seoDescription: 'Learn how Solvely captures questions from your screen and turns them into clear, step-by-step homework help without interrupting your workflow.',
  },
  {
    slug: 'step-by-step',
    eyebrow: 'Step-by-Step AI',
    title: 'See the reasoning, not just the result.',
    description: 'Solvely breaks difficult questions into understandable steps so you can follow the logic, check your work, and learn what to do next.',
    detailHeading: 'Answers that show the work.',
    detail: 'A fast answer is useful. A useful explanation is better. Solvely presents the key move, the reason it works, and the next step in a format you can read at a glance.',
    highlights: ['Clear steps for math, science, and coding', 'Hints when you want to try the next move', 'Explanations that stay tied to the original question'],
    steps: [
      { title: 'Understand the goal', description: 'Identify what the question is asking before jumping into the calculation.' },
      { title: 'Follow each move', description: 'Read the solution one step at a time with the important work kept visible.' },
      { title: 'Apply the pattern', description: 'Use the explanation to approach the next problem with more confidence.' },
    ],
    visualLabel: 'Explanation',
    visualValue: 'Subtract 7 → 3x = 15',
    visualSecondary: 'Next: divide both sides by 3',
    seoTitle: 'Step-by-Step AI Homework Help | Solvely',
    seoDescription: 'Solvely explains math, science, coding, and homework questions step by step so students can understand the reasoning behind each answer.',
  },
  {
    slug: 'study-vault',
    eyebrow: 'Study Vault',
    title: 'Keep the answers worth remembering.',
    description: 'Organize problems, explanations, and review material in one place so the help you get today can support your next study session too.',
    detailHeading: 'Turn one solved problem into a better study habit.',
    detail: 'Study Vault gives your solved questions a place to live. Revisit the ideas you found difficult, collect useful explanations, and build a more organized record of what you are learning.',
    highlights: ['Keep problems and explanations together', 'Return to difficult topics when you review', 'Build a personal library of useful work'],
    steps: [
      { title: 'Save the moment', description: 'Keep a problem and its explanation together while it is still fresh.' },
      { title: 'Organize the pattern', description: 'Group related questions so review starts with the concepts you need most.' },
      { title: 'Review with context', description: 'Come back to the original question instead of relying on an isolated final answer.' },
    ],
    visualLabel: 'Study Vault',
    visualValue: 'Calculus · 12 saved',
    visualSecondary: '3 topics ready to review',
    seoTitle: 'Study Vault for Organized Homework Help | Solvely',
    seoDescription: 'Use Solvely Study Vault to keep homework questions, solutions, and review material organized for your next study session.',
  },
  {
    slug: 'focus-mode',
    eyebrow: 'Focus Mode',
    title: 'A private overlay that stays out of your way.',
    description: 'Focus Mode keeps Solvely available on-screen without taking over your workflow. Open it when you need clarity, move it aside, or close it when you want a clean canvas.',
    detailHeading: 'Designed for focus, privacy, and control.',
    detail: 'We call this Focus Mode—not an invisibility promise. It is a low-distraction desktop overlay built to keep your attention on the work in front of you. Use it responsibly and follow the rules for your course, school, or workplace.',
    highlights: ['Open help when you need it', 'Move or close the overlay in a moment', 'Keep your desktop workflow private and focused'],
    steps: [
      { title: 'Open on demand', description: 'Bring up the assistant only when a question needs another perspective.' },
      { title: 'Ask in context', description: 'Capture the problem you are already viewing and choose an answer, hint, or explanation.' },
      { title: 'Return to the work', description: 'Dismiss or move the overlay so your main workspace stays clear.' },
    ],
    visualLabel: 'Focus Mode',
    visualValue: 'Overlay ready',
    visualSecondary: 'Private · low distraction · on demand',
    seoTitle: 'Solvely Focus Mode | Private On-Screen Study Assistant',
    seoDescription: 'Learn how Solvely Focus Mode keeps an on-screen study assistant private, low-distraction, and available when you need help.',
  },
  {
    slug: 'share-export',
    eyebrow: 'Share & Export',
    title: 'Make explanations useful beyond the moment.',
    description: 'Turn a helpful solution into a clean reference you can review, export, or share with classmates when collaboration makes sense.',
    detailHeading: 'Keep the explanation, not only the answer.',
    detail: 'When a solution is worth revisiting, keep it in a format that works for your study flow. Solvely is built around explanations you can review later and share when it helps your group learn.',
    highlights: ['Keep a readable solution reference', 'Export useful work for later review', 'Share explanations with the right context'],
    steps: [
      { title: 'Choose what matters', description: 'Keep the answer, the key steps, or the full explanation depending on your goal.' },
      { title: 'Prepare the reference', description: 'Use a clean format that is easy to revisit during study or review.' },
      { title: 'Share thoughtfully', description: 'Send explanations that support learning instead of dropping a result without context.' },
    ],
    visualLabel: 'Export ready',
    visualValue: 'Linear algebra · PDF',
    visualSecondary: 'Explanation included',
    seoTitle: 'Share and Export AI Homework Explanations | Solvely',
    seoDescription: 'Keep, export, and share Solvely explanations so useful homework help can become a reusable study reference.',
  },
  {
    slug: 'universal-helper',
    eyebrow: 'Universal Helper',
    title: 'Bring help to the apps you already use.',
    description: 'Get screen-aware study help across your everyday learning tools, from browser-based coursework to desktop applications.',
    detailHeading: 'One study assistant for a real-world workflow.',
    detail: 'Your questions do not all live in one app. Universal Helper is designed around the screen in front of you, so the workflow can follow you across course platforms, documents, browsers, and desktop study sessions.',
    highlights: ['Work across browser and desktop contexts', 'Keep the same explanation-first workflow', 'Spend less time moving content between apps'],
    steps: [
      { title: 'Stay where you are', description: 'Keep working in the course platform, document, or app you already opened.' },
      { title: 'Capture the context', description: 'Use the on-screen workflow to bring the relevant question into focus.' },
      { title: 'Continue with clarity', description: 'Read the explanation and return to the original task without rebuilding the setup.' },
    ],
    visualLabel: 'Universal Helper',
    visualValue: 'Canvas · WebAssign · Desktop',
    visualSecondary: 'Same explanation-first workflow',
    seoTitle: 'On-Screen AI Study Help Across Your Apps | Solvely',
    seoDescription: 'Solvely brings screen-aware homework help to browser-based coursework, documents, and desktop study sessions.',
  },
]

export function getFeaturePage(slug: string) {
  return featurePages.find((feature) => feature.slug === slug)
}

function FeatureVisual({ feature }: { feature: FeaturePageContent }) {
  return (
    <div className={`feature-detail-visual feature-detail-visual--${feature.slug}`} role="img" aria-label={`${feature.visualLabel}: ${feature.visualValue}`}>
      <div className="feature-visual-glow" aria-hidden="true" />
      <div className="feature-visual-window">
        <div className="feature-visual-window-bar">
          <span className="feature-visual-brand">Solvely</span>
          <span className="feature-visual-status"><i aria-hidden="true" /> Ready</span>
        </div>
        <div className="feature-visual-window-body">
          <span className="feature-visual-label">{feature.visualLabel}</span>
          <strong>{feature.visualValue}</strong>
          <span className="feature-visual-secondary">{feature.visualSecondary}</span>
          <div className="feature-visual-progress" aria-hidden="true"><span /></div>
        </div>
      </div>
      <span className="feature-visual-chip feature-visual-chip--one">On-screen help</span>
      <span className="feature-visual-chip feature-visual-chip--two">Step-by-step</span>
    </div>
  )
}

export function FeatureDetailPage({ feature }: { feature: FeaturePageContent }) {
  const [session, setSession] = useState<Session | null>(null)
  const [authMode, setAuthMode] = useState<AuthMode | null>(null)

  useEffect(() => {
    if (!supabase) return

    let active = true
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setSession(data.session)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSession(nextSession)
    })

    return () => {
      active = false
      authListener.subscription.unsubscribe()
    }
  }, [])

  async function signOut() {
    if (!supabase) return
    await supabase.auth.signOut()
  }

  return (
    <div className="feature-detail-page">
      <Navbar
        session={session}
        onSignOut={() => void signOut()}
        onAuthClick={setAuthMode}
      />

      <main>
        <section className="feature-detail-hero">
          <div className="feature-detail-hero-copy">
            <p className="feature-detail-eyebrow">{feature.eyebrow}</p>
            <h1>{feature.title}</h1>
            <p className="feature-detail-lede">{feature.description}</p>
            <div className="feature-detail-actions">
              <a className="feature-detail-primary-action" href="/">Explore Solvely</a>
              <a className="feature-detail-secondary-action" href="/pricing">See pricing</a>
            </div>
          </div>
          <FeatureVisual feature={feature} />
        </section>

        <section className="feature-detail-section feature-detail-intro">
          <div className="feature-detail-section-heading">
            <p className="feature-detail-eyebrow">Built around the moment you need it</p>
            <h2>{feature.detailHeading}</h2>
          </div>
          <div className="feature-detail-intro-copy">
            <p>{feature.detail}</p>
            <ul>
              {feature.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
            </ul>
          </div>
        </section>

        <section className="feature-detail-section feature-detail-steps-section">
          <div className="feature-detail-section-heading feature-detail-section-heading--centered">
            <p className="feature-detail-eyebrow">A simple loop</p>
            <h2>From question to next step.</h2>
          </div>
          <div className="feature-detail-steps">
            {feature.steps.map((step, index) => (
              <article className="feature-detail-step" key={step.title}>
                <span className="feature-detail-step-number">0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="feature-detail-cta-section">
          <div className="feature-detail-cta">
            <p className="feature-detail-eyebrow">Ready when you are</p>
            <h2>Keep your study flow moving.</h2>
            <p>Try Solvely on your next question and see how an on-screen explanation fits into the way you already work.</p>
            <a className="feature-detail-primary-action" href="/pricing">Choose a plan</a>
          </div>
        </section>
      </main>

      <footer className="feature-detail-footer">
        <a href="/" className="feature-detail-footer-brand">HeySolvely</a>
        <nav aria-label="Feature page footer navigation">
          <a href="/features/instant-capture">Features</a>
          <a href="/features/focus-mode">Focus Mode</a>
          <a href="/pricing">Pricing</a>
          <a href="/compare">Compare tools</a>
        </nav>
        <span>© 2026 HeySolvely. All rights reserved.</span>
      </footer>

      {authMode && (
        <AuthModal
          mode={authMode}
          onClose={() => setAuthMode(null)}
          onModeChange={setAuthMode}
          redirectTo={`${window.location.origin}/onboarding`}
          onAuthenticated={(nextSession) => {
            setSession(nextSession)
            setAuthMode(null)
          }}
        />
      )}
    </div>
  )
}

import { useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AuthModal, type AuthMode } from './components/AuthModal'
import { DESKTOP_DOWNLOAD_URL } from './lib/desktopDownload'
import {
  FREE_STARTER_USES,
  getOnboardingProfile,
  saveOnboardingProfile,
  type OnboardingAnswers,
} from './lib/onboarding'
import { supabase } from './lib/supabase'

const onboardingQuestions = [
  {
    key: 'studyFocus' as const,
    title: 'What are you studying right now?',
    description: 'Choose the area you want Solvely to help with most.',
    options: ['Math & science', 'Writing & humanities', 'Coding & computer science', 'A little bit of everything'],
  },
  {
    key: 'studyMoment' as const,
    title: 'When do you want Solvely by your side?',
    description: 'This helps us shape your first study experience.',
    options: ['Homework help', 'Lecture notes & transcripts', 'Exam preparation', 'Daily study sessions'],
  },
  {
    key: 'studyGoal' as const,
    title: 'What is your biggest study goal?',
    description: 'There is no wrong answer—pick what matters most today.',
    options: ['Understand difficult topics', 'Work through problems faster', 'Build better study habits', 'Improve my grades'],
  },
] as const

type OnboardingStep = 0 | 1 | 2
type PageState = 'checking' | 'needs-auth' | 'questions' | 'saving' | 'reward' | 'error'

function getSafeNextPath() {
  const requestedNext = new URLSearchParams(window.location.search).get('next')
  if (requestedNext?.startsWith('/') && !requestedNext.startsWith('//')) return requestedNext
  return '/'
}

const blankAnswers: OnboardingAnswers = {
  studyFocus: '',
  studyMoment: '',
  studyGoal: '',
}

export function OnboardingPage() {
  const [pageState, setPageState] = useState<PageState>('checking')
  const [session, setSession] = useState<Session | null>(null)
  const [authMode, setAuthMode] = useState<AuthMode | null>(null)
  const [step, setStep] = useState<OnboardingStep>(0)
  const [answers, setAnswers] = useState<OnboardingAnswers>(blankAnswers)
  const [errorMessage, setErrorMessage] = useState('')
  const nextPath = getSafeNextPath()

  useEffect(() => {
    if (!supabase) {
      setErrorMessage('Authentication is not configured yet. Add the Supabase values to .env.local.')
      setPageState('error')
      return
    }

    let isMounted = true

    const loadSession = async (nextSession: Session | null) => {
      if (!isMounted) return
      setSession(nextSession)

      if (!nextSession) {
        setPageState('needs-auth')
        setAuthMode('sign-in')
        return
      }

      const { data: profile, error } = await getOnboardingProfile(nextSession.user.id)
      if (!isMounted) return
      if (error) {
        setErrorMessage(error.message)
        setPageState('error')
        return
      }

      if (profile?.onboarding_completed === true) {
        window.location.replace(nextPath)
        return
      }

      setPageState('questions')
    }

    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        setErrorMessage(error.message)
        setPageState('error')
        return
      }
      void loadSession(data.session)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      window.setTimeout(() => void loadSession(nextSession), 0)
    })

    return () => {
      isMounted = false
      authListener.subscription.unsubscribe()
    }
  }, [nextPath])

  const question = onboardingQuestions[step]
  const selectedAnswer = answers[question.key]

  function updateAnswer(value: string) {
    setAnswers((previous) => ({ ...previous, [question.key]: value }))
    setErrorMessage('')
  }

  function goBack() {
    if (step === 0) return
    setErrorMessage('')
    setStep((previous) => (previous - 1) as OnboardingStep)
  }

  async function handleAdvance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedAnswer) {
      setErrorMessage('Choose an option to continue.')
      return
    }

    if (step < onboardingQuestions.length - 1) {
      setErrorMessage('')
      setStep((previous) => (previous + 1) as OnboardingStep)
      return
    }

    if (!session) {
      setPageState('needs-auth')
      setAuthMode('sign-in')
      return
    }

    setPageState('saving')
    setErrorMessage('')
    const error = await saveOnboardingProfile(session.user, answers)
    if (error) {
      setErrorMessage(error.message)
      setPageState('questions')
      return
    }

    setPageState('reward')
  }

  const authPrompt = (
    <>
      <main className="onboarding-page" aria-live="polite">
        <section className="auth-modal onboarding-card onboarding-auth-card">
          <div className="auth-modal-content">
            <div className="auth-modal-header">
              <p className="auth-brand">HeySolvely</p>
              <h1>Finish setting up your account</h1>
              <p className="auth-description">Sign in or create an account to personalize your first study session.</p>
            </div>
            <button className="download-link auth-submit onboarding-auth-button" type="button" onClick={() => setAuthMode('sign-in')}>
              Sign in to continue
            </button>
            <div className="auth-modal-footer">
              <p className="auth-mode-prompt">
                <span>New to Solvely?</span>
                <button className="auth-mode-switch" type="button" onClick={() => setAuthMode('sign-up')}>
                  Create an account
                </button>
              </p>
            </div>
          </div>
        </section>
      </main>
      {authMode && (
        <AuthModal
          mode={authMode}
          redirectTo={`${window.location.origin}/onboarding${window.location.search}`}
          onClose={() => setAuthMode(null)}
          onModeChange={setAuthMode}
        />
      )}
    </>
  )

  if (pageState === 'checking') {
    return (
      <main className="onboarding-page" aria-live="polite">
        <section className="auth-modal onboarding-card onboarding-loading-card">
          <div className="auth-modal-content">
            <div className="onboarding-spinner" aria-hidden="true" />
            <p>Preparing your Solvely setup…</p>
          </div>
        </section>
      </main>
    )
  }

  if (pageState === 'needs-auth') return authPrompt

  if (pageState === 'error') {
    return (
      <main className="onboarding-page" aria-live="polite">
        <section className="auth-modal onboarding-card onboarding-auth-card">
          <div className="auth-modal-content">
            <div className="auth-modal-header">
              <p className="auth-brand">HeySolvely</p>
              <h1>We couldn’t load your setup</h1>
              <p className="auth-description">{errorMessage || 'Please try again.'}</p>
            </div>
            <button className="download-link auth-submit onboarding-auth-button" type="button" onClick={() => window.location.reload()}>
              Try again
            </button>
          </div>
        </section>
      </main>
    )
  }

  if (pageState === 'reward') {
    return (
      <main className="onboarding-page" aria-live="polite">
        <section className="auth-modal onboarding-card onboarding-reward-card">
          <div className="auth-modal-content">
            <div className="reward-animation" aria-hidden="true">
              <span className="reward-spark reward-spark-one" />
              <span className="reward-spark reward-spark-two" />
              <span className="reward-spark reward-spark-three" />
              <span className="reward-orb">✓</span>
            </div>
            <div className="auth-modal-header">
              <p className="auth-brand">You’re all set</p>
              <h1>You got {FREE_STARTER_USES} free uses</h1>
              <p className="auth-description">Your starter uses are ready. Download HeySolvely and try it on your next question.</p>
            </div>
            <a className="download-link auth-submit onboarding-auth-button" href={DESKTOP_DOWNLOAD_URL} target="_blank" rel="noreferrer">
              Get the desktop app
            </a>
            <div className="auth-modal-footer">
              <button className="onboarding-text-button" type="button" onClick={() => window.location.assign(nextPath)}>
                Continue to HeySolvely
              </button>
            </div>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="onboarding-page" aria-live="polite">
      <section className="auth-modal onboarding-card onboarding-question-card">
        <div className="auth-modal-content">
          <div className="onboarding-progress" aria-label={`Question ${step + 1} of ${onboardingQuestions.length}`}>
            <span>Question {step + 1} of {onboardingQuestions.length}</span>
            <div className="onboarding-progress-track" aria-hidden="true">
              <span style={{ width: `${((step + 1) / onboardingQuestions.length) * 100}%` }} />
            </div>
          </div>

          <form className="onboarding-form" onSubmit={(event) => void handleAdvance(event)}>
            <fieldset>
              <legend>{question.title}</legend>
              <p className="onboarding-question-description">{question.description}</p>
              <div className="onboarding-options">
                {question.options.map((option) => (
                  <button
                    className="onboarding-option"
                    type="button"
                    key={option}
                    aria-pressed={selectedAnswer === option}
                    onClick={() => updateAnswer(option)}
                  >
                    <span className="onboarding-option-check" aria-hidden="true">✓</span>
                    <span>{option}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            {errorMessage && <p className="auth-message auth-error" role="alert">{errorMessage}</p>}

            <div className="onboarding-actions">
              {step > 0 ? (
                <button className="onboarding-back-button" type="button" onClick={goBack} disabled={pageState === 'saving'}>
                  Back
                </button>
              ) : <span />}
              <button className="download-link auth-submit onboarding-next-button" type="submit" disabled={!selectedAnswer || pageState === 'saving'}>
                {pageState === 'saving' ? 'Saving…' : step === onboardingQuestions.length - 1 ? 'Finish setup' : 'Continue'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  )
}

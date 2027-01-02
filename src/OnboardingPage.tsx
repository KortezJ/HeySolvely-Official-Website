import { OnboardingProgress } from './components/OnboardingProgress'
import { OnboardingDiscoveryIcon } from './components/OnboardingDiscoveryIcon'
import { useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AuthModal, type AuthMode } from './components/AuthModal'
import { BrandMark } from './components/BrandMark'
import { RewardWave } from './components/RewardWave'
import {
  FREE_STARTER_USES,
  getOnboardingProfile,
  saveOnboardingProfile,
  type OnboardingAnswers,
} from './lib/onboarding'
import { supabase } from './lib/supabase'

const onboardingQuestions = [
  {
    key: 'educationLevel' as const,
    title: 'What is your education level?',
    description: 'This helps us tailor your first study experience.',
    options: ['Middle school', 'High school', 'College / university', 'Graduate school', 'Other / continuing education'],
  },
  {
    key: 'studyUseCase' as const,
    title: 'What will you use Solvely for most?',
    description: 'Choose what you want the most help with right now.',
    options: ['Homework help', 'Lecture notes & transcripts', 'Exam preparation', 'Understanding difficult topics', 'All of the above'],
  },
  {
    key: 'discoverySource' as const,
    title: 'Where did you find us?',
    description: 'This helps us understand which channels are reaching students.',
    options: ['TikTok', 'YouTube', 'Instagram', 'Facebook', 'ChatGPT or another AI', 'Google / search', 'Reddit', 'Teacher or school', 'Discord / online community', 'Friend or classmate', 'Other'],
  },
] as const

type OnboardingStep = 0 | 1 | 2
type PageState = 'checking' | 'needs-auth' | 'questions' | 'saving' | 'reward' | 'error'
type SelectedOptions = Partial<Record<keyof OnboardingAnswers, string>>

function getSafeNextPath() {
  const requestedNext = new URLSearchParams(window.location.search).get('next')
  if (requestedNext?.startsWith('/') && !requestedNext.startsWith('//')) return requestedNext
  return '/'
}

const blankAnswers: OnboardingAnswers = {
  educationLevel: '',
  studyUseCase: '',
  discoverySource: '',
}

export function OnboardingPage() {
  const [pageState, setPageState] = useState<PageState>('checking')
  const [session, setSession] = useState<Session | null>(null)
  const [authMode, setAuthMode] = useState<AuthMode | null>(null)
  const [step, setStep] = useState<OnboardingStep>(0)
  const [answers, setAnswers] = useState<OnboardingAnswers>(blankAnswers)
  const [selectedOptions, setSelectedOptions] = useState<SelectedOptions>({})
  const [otherAnswers, setOtherAnswers] = useState<SelectedOptions>({})
  const [errorMessage, setErrorMessage] = useState('')
  const nextPath = getSafeNextPath()
  const previewMode = import.meta.env.DEV && new URLSearchParams(window.location.search).get('test') === '1'

  useEffect(() => {
    if (previewMode) {
      setPageState('questions')
      return undefined
    }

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
  }, [nextPath, previewMode])

  const question = onboardingQuestions[step]
  const selectedOption = selectedOptions[question.key]
  const otherOption = question.options.find((option) => option.toLowerCase().startsWith('other'))
  const isOtherSelection = Boolean(otherOption && selectedOption === otherOption)
  const selectedAnswer = isOtherSelection ? otherAnswers[question.key]?.trim() || '' : answers[question.key]

  function updateAnswer(value: string) {
    const isOther = value.toLowerCase().startsWith('other')
    setSelectedOptions((previous) => ({ ...previous, [question.key]: value }))
    setAnswers((previous) => ({ ...previous, [question.key]: isOther ? '' : value }))
    if (isOther) {
      setOtherAnswers((previous) => ({ ...previous, [question.key]: previous[question.key] || '' }))
    }
    setErrorMessage('')
  }

  function updateOtherAnswer(value: string) {
    setOtherAnswers((previous) => ({ ...previous, [question.key]: value }))
    setAnswers((previous) => ({ ...previous, [question.key]: value.trim() }))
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
      if (previewMode) {
        setPageState('reward')
        return
      }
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
              <p className="auth-brand"><BrandMark />HeySolvely</p>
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
              <p className="auth-brand"><BrandMark />HeySolvely</p>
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
    const reward = (
        <RewardWave>
          <section className="auth-modal onboarding-card onboarding-reward-card">
            <div className="auth-modal-content">
              <div className="auth-modal-header">
                <h1>{FREE_STARTER_USES} free uses unlocked</h1>
                <p className="auth-description">Try Solvely on your next question.</p>
              </div>
              <div className="auth-modal-footer">
                <button className="download-link auth-submit onboarding-auth-button" type="button" onClick={() => window.location.assign(nextPath)}>
                  Continue
                </button>
              </div>
            </div>
          </section>
        </RewardWave>
    )
    return <main className="onboarding-page" aria-live="polite">{reward}</main>
  }

  const questionCard = (
      <section className="auth-modal onboarding-card onboarding-question-card">
        <div className="auth-modal-content">
          <OnboardingProgress step={step} total={onboardingQuestions.length} />

          <form className="onboarding-form" onSubmit={(event) => void handleAdvance(event)}>
            <fieldset>
              <legend>{question.title}</legend>
              <p className="onboarding-question-description">{question.description}</p>
              <div className="onboarding-options">
                {question.options.map((option) => (
                  <button
                    className={option === 'ChatGPT or another AI' ? 'onboarding-option onboarding-option-wide' : 'onboarding-option'}
                    type="button"
                    key={option}
                    aria-pressed={selectedOption === option}
                    onClick={() => updateAnswer(option)}
                  >
                    <span>{option}</span>
                    {question.key === 'discoverySource' && <OnboardingDiscoveryIcon option={option} />}
                  </button>
                ))}
              </div>
              {isOtherSelection && (
                <label className="onboarding-other-field">
                  <span>{question.key === 'educationLevel' ? 'Tell us more about your education' : 'Tell us where you found us'}</span>
                  <input
                    type="text"
                    value={otherAnswers[question.key] || ''}
                    placeholder={question.key === 'educationLevel' ? 'e.g. trade school or adult learner' : 'e.g. Reddit or another website'}
                    onChange={(event) => updateOtherAnswer(event.target.value)}
                    required
                  />
                </label>
              )}
            </fieldset>

            {errorMessage && <p className="auth-message auth-error" role="alert">{errorMessage}</p>}

            <div className="onboarding-actions">
              {step > 0 && (
                <button className="download-link onboarding-back-button" type="button" onClick={goBack} disabled={pageState === 'saving'}>
                  Back
                </button>
              )}
              <button className="download-link auth-submit onboarding-next-button" type="submit" disabled={!selectedAnswer || pageState === 'saving'}>
                {pageState === 'saving' ? 'Saving…' : step === onboardingQuestions.length - 1 ? 'Finish setup' : 'Continue'}
              </button>
            </div>
          </form>
        </div>
      </section>
  )

  return <main className="onboarding-page" aria-live="polite">{questionCard}</main>
}

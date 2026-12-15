import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { RewardWave } from './RewardWave'
import {
  FREE_STARTER_USES,
  saveOnboardingProfile,
  type OnboardingAnswers,
} from '../lib/onboarding'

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
    options: ['TikTok', 'YouTube', 'Instagram', 'Facebook', 'Google / search', 'Friend or classmate', 'Discord / online community', 'Other'],
  },
] as const

type OnboardingStep = 0 | 1 | 2
type FlowState = 'questions' | 'saving' | 'reward'
type SelectedOptions = Partial<Record<keyof OnboardingAnswers, string>>

const blankAnswers: OnboardingAnswers = {
  educationLevel: '',
  studyUseCase: '',
  discoverySource: '',
}

interface EmbeddedOnboardingProps {
  session: Session | null
  previewMode?: boolean
  onComplete: () => void
}

export function EmbeddedOnboarding({ session, previewMode = false, onComplete }: EmbeddedOnboardingProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [flowState, setFlowState] = useState<FlowState>('questions')
  const [step, setStep] = useState<OnboardingStep>(0)
  const [answers, setAnswers] = useState<OnboardingAnswers>(blankAnswers)
  const [selectedOptions, setSelectedOptions] = useState<SelectedOptions>({})
  const [otherAnswers, setOtherAnswers] = useState<SelectedOptions>({})
  const [errorMessage, setErrorMessage] = useState('')
  const question = onboardingQuestions[step]
  const selectedOption = selectedOptions[question.key]
  const otherOption = question.options.find((option) => option.toLowerCase().startsWith('other'))
  const isOtherSelection = selectedOption === otherOption
  const selectedAnswer = isOtherSelection ? otherAnswers[question.key]?.trim() || '' : answers[question.key]

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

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

    if (previewMode) {
      setFlowState('reward')
      return
    }

    if (!session) {
      setErrorMessage('Please finish signing in before completing setup.')
      return
    }

    setFlowState('saving')
    setErrorMessage('')
    const error = await saveOnboardingProfile(session.user, answers)
    if (error) {
      setErrorMessage(error.message)
      setFlowState('questions')
      return
    }

    setFlowState('reward')
  }

  return (
    <dialog
      ref={dialogRef}
      className="embedded-onboarding-shell"
      aria-label="Solvely onboarding"
      onCancel={(event) => {
        event.preventDefault()
        if (previewMode) onComplete()
      }}
    >
      {flowState === 'reward' ? (
        <RewardWave>
          <div className="auth-modal onboarding-card onboarding-reward-card">
            <div className="auth-modal-content">
              <div className="auth-modal-header">
                <h1>{FREE_STARTER_USES} free uses unlocked</h1>
                <p className="auth-description">Try Solvely on your next question.</p>
              </div>
              <div className="auth-modal-footer">
                {previewMode && <p className="onboarding-preview-note">Preview mode — nothing was saved.</p>}
                <button className="download-link download-link-mac auth-submit onboarding-auth-button" type="button" onClick={onComplete}>
                  Continue
                </button>
              </div>
            </div>
          </div>
        </RewardWave>
      ) : (
        <div className="auth-modal onboarding-card onboarding-question-card">
          <div className="auth-modal-content">
            <div className="onboarding-progress" aria-label={`Question ${step + 1} of ${onboardingQuestions.length}`}>
              <span>Question {step + 1} of {onboardingQuestions.length}</span>
              <div className="onboarding-progress-track" aria-hidden="true">
                <span style={{ width: `${((step + 1) / onboardingQuestions.length) * 100}%` }} />
              </div>
            </div>

            {previewMode && <p className="onboarding-preview-note">Preview mode — answers will not be saved.</p>}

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
                      aria-pressed={selectedOption === option}
                      onClick={() => updateAnswer(option)}
                    >
                      <span>{option}</span>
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
                  <button className="download-link onboarding-back-button" type="button" onClick={goBack} disabled={flowState === 'saving'}>
                    Back
                  </button>
                )}
                <button className="download-link download-link-mac auth-submit onboarding-next-button" type="submit" disabled={!selectedAnswer || flowState === 'saving'}>
                  {flowState === 'saving' ? 'Saving…' : step === onboardingQuestions.length - 1 ? 'Finish setup' : 'Continue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </dialog>
  )
}

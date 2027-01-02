export function OnboardingProgress({ step, total }: { step: number, total: number }) {
  return (
    <div className="onboarding-progress" role="progressbar" aria-label="Onboarding progress"
      aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1}
      aria-valuetext={`Step ${step + 1} of ${total}`}>
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className="onboarding-progress-dot" aria-hidden="true"
          data-state={index === step ? 'current' : index < step ? 'complete' : 'upcoming'} />
      ))}
    </div>
  )
}

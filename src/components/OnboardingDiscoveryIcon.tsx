const brandIcons: Record<string, string> = {
  'TikTok': 'tiktok',
  'YouTube': 'youtube',
  'Instagram': 'instagram',
  'Facebook': 'facebook',
  'Google / search': 'google',
  'Reddit': 'reddit',
  'Discord / online community': 'discord',
}

const aiLogos = ['chatgpt', 'claude', 'gemini', 'perplexity'] as const
const iconPath = (name: string) => `${import.meta.env.BASE_URL}onboarding-icons/${name}.svg`

export function OnboardingDiscoveryIcon({ option }: { option: string }) {
  if (option === 'ChatGPT or another AI') {
    return (
      <span className="onboarding-ai-icons" aria-hidden="true">
        {aiLogos.map(logo => (
          <img key={logo} className="onboarding-ai-icon" src={iconPath(logo)} alt="" />
        ))}
      </span>
    )
  }

  const brand = brandIcons[option]
  return brand ? <img className="onboarding-brand-icon" src={iconPath(brand)} alt="" aria-hidden="true" /> : null
}

import type { User } from '@supabase/supabase-js'
import { supabase } from './supabase'

export const FREE_STARTER_USES = 5

export interface OnboardingAnswers {
  educationLevel: string
  studyUseCase: string
  discoverySource: string
}

interface OnboardingProfileRow {
  onboarding_completed: boolean | null
  onboarding_data: Record<string, unknown> | null
}

export async function getOnboardingProfile(userId: string) {
  if (!supabase) {
    return { data: null as OnboardingProfileRow | null, error: new Error('Supabase is not configured.') }
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('onboarding_completed, onboarding_data')
    .eq('id', userId)
    .maybeSingle<OnboardingProfileRow>()

  return { data, error }
}

export async function saveOnboardingProfile(user: User, answers: OnboardingAnswers) {
  if (!supabase) return new Error('Supabase is not configured.')

  const metadata = user.user_metadata as Record<string, unknown> | undefined
  const fullName = [metadata?.full_name, metadata?.name].find(
    (value): value is string => typeof value === 'string' && value.trim().length > 0,
  )

  const { error } = await supabase.from('profiles').upsert({
    id: user.id,
    full_name: fullName?.trim() || null,
    email: user.email || null,
    onboarding_completed: true,
    onboarding_data: {
      ...answers,
      reward: {
        freeUses: FREE_STARTER_USES,
        grantedAt: new Date().toISOString(),
      },
    },
  }, { onConflict: 'id' })

  return error
}

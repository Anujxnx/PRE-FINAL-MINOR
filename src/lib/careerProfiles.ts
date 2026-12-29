import { isSupabaseConfigured, supabase } from './supabase'
import type { CareerProfileData, CareerProfileRecord } from '../types/careerProfile'

const ensureSupabaseConfigured = () => {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.',
    )
  }
}

export const loadCareerProfile = async (
  userId: string,
): Promise<CareerProfileRecord | null> => {
  ensureSupabaseConfigured()

  const { data, error } = await supabase
    .from('career_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  return data as CareerProfileRecord | null
}

export const saveCareerProfile = async (
  userId: string,
  profile: CareerProfileData,
  onboardingCompleted: boolean,
  currentStep: number,
): Promise<CareerProfileRecord> => {
  ensureSupabaseConfigured()

  const { data, error } = await supabase
    .from('career_profiles')
    .upsert(
      {
        user_id: userId,
        basic_information: profile.basicInformation,
        interests_preferences: profile.interestsPreferences,
        skills_proficiencies: profile.skillsProficiencies,
        career_preferences: profile.careerPreferences,
        goals_constraints: profile.goalsConstraints,
        family_perspectives: profile.familyPerspectives,
        onboarding_completed: onboardingCompleted,
        current_step: Math.min(6, Math.max(1, currentStep)),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    )
    .select('*')
    .single()

  if (error) throw error
  return data as CareerProfileRecord
}

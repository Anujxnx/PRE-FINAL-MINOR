import { isSupabaseConfigured, supabase } from './supabase'
import { careerCatalog, scoringVersion } from './careerCatalog'
import { generateCareerRecommendations } from './careerInsights'
import { getCareerProfileData, type CareerProfileRecord } from '../types/careerProfile'
import type {
  CareerDimensionScores,
  CareerRecommendation,
  CareerRecommendationRecord,
  FamilyDecisionResponse,
  FamilyInvite,
  FamilyLink,
} from '../types/careerInsights'

export interface CounsellingMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export type FamilyDecisionInput = Pick<
  FamilyDecisionResponse,
  | 'preferred_career_direction'
  | 'education_budget'
  | 'preferred_study_location'
  | 'financial_constraints'
  | 'expectations'
  | 'employment_considerations'
  | 'additional_concerns'
>

const ensureSupabaseConfigured = () => {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.',
    )
  }
}

const asDimensionScores = (value: unknown): CareerDimensionScores =>
  value as CareerDimensionScores

const restoreRecommendations = (records: CareerRecommendationRecord[]): CareerRecommendation[] => {
  const options = new Map(careerCatalog.map((career) => [career.slug, career]))
  return records.flatMap((record) => {
    const career = options.get(record.career_slug)
    if (!career) return []
    return [{
      career,
      overallScore: record.overall_score,
      scoreCoverage: record.score_coverage,
      dimensions: asDimensionScores(record.dimension_scores),
      matchedInterests: record.matched_interests,
      matchedSkills: record.matched_skills,
      skillsToDevelop: record.skills_to_develop,
      explanation: record.explanation,
      isAlternative: Boolean(record.alternative_reason),
      alternativeReason: record.alternative_reason,
    }]
  })
}

export const loadCareerRecommendations = async (
  profile: CareerProfileRecord,
): Promise<CareerRecommendation[]> => {
  ensureSupabaseConfigured()

  const { data, error } = await supabase
    .from('career_recommendations')
    .select('*')
    .eq('career_profile_id', profile.id)
    .order('rank', { ascending: true })

  if (error) throw error
  const saved = data as CareerRecommendationRecord[]
  const isCurrent = saved.length === careerCatalog.length &&
    saved.every((record) =>
      record.profile_updated_at === profile.updated_at &&
      record.scoring_version === scoringVersion,
    )
  if (isCurrent) return restoreRecommendations(saved)

  const recommendations = generateCareerRecommendations(getCareerProfileData(profile))

  const assumptions = [
    'Affordability is not scored because verified, location-specific training costs are unavailable.',
    'Accessibility estimates qualification readiness only; local admissions, licensing and location access must be confirmed.',
    'Opportunity information measures guide coverage, not live job openings, salaries or employment likelihood.',
    'The overall score is a weighted advisory estimate and is not a guarantee of career success.',
  ]
  const { error: saveError } = await supabase.rpc('save_career_insights', {
    p_profile_updated_at: profile.updated_at,
    p_scoring_version: scoringVersion,
    p_recommendations: recommendations.map((item, index) => ({
      career_slug: item.career.slug,
      rank: index + 1,
      overall_score: item.overallScore,
      score_coverage: item.scoreCoverage,
      dimension_scores: item.dimensions,
      matched_interests: item.matchedInterests,
      matched_skills: item.matchedSkills,
      skills_to_develop: item.skillsToDevelop,
      explanation: item.explanation,
      alternative_reason: item.alternativeReason,
    })),
    p_assessments: recommendations.map((item) => ({
      career_slug: item.career.slug,
      overall_score: item.overallScore,
      score_coverage: item.scoreCoverage,
      dimension_scores: item.dimensions,
      assumptions,
    })),
  })
  if (saveError) throw saveError
  return recommendations
}

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')

const hashInviteCode = async (code: string) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code))
  return toHex(new Uint8Array(digest))
}

export const createFamilyInvite = async (): Promise<{ code: string; expiresAt: string }> => {
  ensureSupabaseConfigured()
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  const code = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
  const tokenHash = await hashInviteCode(code)
  const { data, error } = await supabase.rpc('create_family_link_invite', {
    p_token_hash: tokenHash,
  })
  if (error) throw error
  const result = Array.isArray(data) ? data[0] : data
  if (
    !result ||
    typeof result !== 'object' ||
    !('invite_expires_at' in result) ||
    typeof result.invite_expires_at !== 'string'
  ) {
    throw new Error('The family invitation was created without a valid expiration time.')
  }
  return { code, expiresAt: result.invite_expires_at }
}

export const redeemFamilyInvite = async (
  code: string,
  relationship: string,
): Promise<string> => {
  ensureSupabaseConfigured()
  const normalizedCode = code.trim()
  if (!/^[A-Za-z0-9_-]{40,48}$/.test(normalizedCode)) {
    throw new Error('Enter the complete invitation code shared by the student.')
  }
  const tokenHash = await hashInviteCode(normalizedCode)
  const { data, error } = await supabase.rpc('redeem_family_link_invite', {
    p_token_hash: tokenHash,
    p_relationship: relationship,
  })
  if (error) throw error
  if (typeof data !== 'string') throw new Error('The invitation could not be redeemed.')
  return data
}

export const loadFamilyLinks = async (): Promise<FamilyLink[]> => {
  ensureSupabaseConfigured()
  const { data, error } = await supabase
    .from('family_links')
    .select('id, student_id, family_user_id, relationship, created_at')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as FamilyLink[]
}

export const loadFamilyInvites = async (): Promise<FamilyInvite[]> => {
  ensureSupabaseConfigured()
  const { data, error } = await supabase
    .from('family_link_invites')
    .select('id, expires_at, redeemed_at')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as FamilyInvite[]
}

export const cancelFamilyInvite = async (inviteId: string) => {
  ensureSupabaseConfigured()
  const { error } = await supabase.from('family_link_invites').delete().eq('id', inviteId)
  if (error) throw error
}

export const revokeFamilyLink = async (linkId: string) => {
  ensureSupabaseConfigured()
  const { error } = await supabase.from('family_links').delete().eq('id', linkId)
  if (error) throw error
}

export const loadFamilyDecisionResponses = async (): Promise<FamilyDecisionResponse[]> => {
  ensureSupabaseConfigured()
  const { data, error } = await supabase
    .from('family_decision_responses')
    .select('*')
    .order('updated_at', { ascending: false })
  if (error) throw error
  return data as FamilyDecisionResponse[]
}

export const saveFamilyDecisionResponse = async (
  studentId: string,
  familyUserId: string,
  response: FamilyDecisionInput,
): Promise<FamilyDecisionResponse> => {
  ensureSupabaseConfigured()
  const { data, error } = await supabase
    .from('family_decision_responses')
    .upsert(
      { student_id: studentId, family_user_id: familyUserId, ...response },
      { onConflict: 'student_id,family_user_id' },
    )
    .select('*')
    .single()
  if (error) throw error
  return data as FamilyDecisionResponse
}

export const loadCounsellingHistory = async (): Promise<CounsellingMessage[]> => {
  ensureSupabaseConfigured()
  const { data, error } = await supabase
    .from('career_counselling_messages')
    .select('id, role, content, created_at')
    .order('created_at', { ascending: true })
    .limit(40)
  if (error) throw error
  return data as CounsellingMessage[]
}

export const askCareerCounsellor = async (question: string): Promise<string> => {
  ensureSupabaseConfigured()
  const { data, error } = await supabase.functions.invoke('career-counsellor', {
    body: { question },
  })
  if (error) {
    if (error.context instanceof Response) {
      let responseBody: { error?: unknown } | null = null
      try {
        responseBody = await error.context.clone().json()
      } catch {
        responseBody = null
      }
      if (typeof responseBody?.error === 'string') throw new Error(responseBody.error)
    }
    throw new Error(error.message || 'The career counsellor could not answer. Try again.')
  }
  if (!data || typeof data.answer !== 'string' || !data.answer.trim()) {
    throw new Error('The career counsellor returned an empty response. Try again.')
  }
  return data.answer
}

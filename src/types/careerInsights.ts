export type CareerDimensionKey =
  | 'interestMatch'
  | 'skillReadiness'
  | 'affordability'
  | 'accessibility'
  | 'opportunityInformation'

export interface CareerDimensionScore {
  score: number | null
  explanation: string
  improvement: string
}

export type CareerDimensionScores = Record<CareerDimensionKey, CareerDimensionScore>

export interface CareerOption {
  slug: string
  title: string
  category: string
  description: string
  interestTerms: string[]
  minimumEducationRank: number
  qualification: string
  requiredSkills: Array<{ name: string; keywords: string[] }>
  learningDuration: string
  pathways: string[]
  opportunities: string[]
  nextSteps: string[]
}

export interface CareerRecommendation {
  career: CareerOption
  overallScore: number | null
  scoreCoverage: number
  dimensions: CareerDimensionScores
  matchedInterests: string[]
  matchedSkills: string[]
  skillsToDevelop: string[]
  explanation: string
  isAlternative: boolean
  alternativeReason: string | null
}

export interface CareerRecommendationRecord {
  id: string
  career_profile_id: string
  user_id: string
  career_slug: string
  rank: number
  overall_score: number | null
  score_coverage: number
  dimension_scores: CareerDimensionScores
  matched_interests: string[]
  matched_skills: string[]
  skills_to_develop: string[]
  explanation: string
  alternative_reason: string | null
  profile_updated_at: string
  scoring_version: string
  created_at: string
  updated_at: string
}

export interface FamilyLink {
  id: string
  student_id: string
  family_user_id: string
  relationship: string
  created_at: string
}

export interface FamilyDecisionResponse {
  id: string
  student_id: string
  family_user_id: string
  preferred_career_direction: string
  education_budget: string
  preferred_study_location: string
  financial_constraints: string
  expectations: string
  employment_considerations: string
  additional_concerns: string
  updated_at: string
}

export interface FamilyInvite {
  id: string
  expires_at: string
  redeemed_at: string | null
}

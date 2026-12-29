import type { CareerProfileData } from '../types/careerProfile'
import type {
  CareerDimensionKey,
  CareerDimensionScores,
  CareerOption,
  CareerRecommendation,
} from '../types/careerInsights'
import { careerCatalog, scoringVersion } from './careerCatalog'

export { scoringVersion }

export const careerDimensionWeights: Record<CareerDimensionKey, number> = {
  interestMatch: 25,
  skillReadiness: 25,
  affordability: 20,
  accessibility: 20,
  opportunityInformation: 10,
}

const normalize = (value: string) =>
  value.toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

const profileInterests = (profile: CareerProfileData) =>
  [
    ...profile.interestsPreferences.areasOfInterest,
    ...profile.interestsPreferences.favoriteSubjects,
    ...profile.interestsPreferences.hobbies,
    ...profile.interestsPreferences.strengths,
    ...profile.careerPreferences.careerFields,
    ...profile.careerPreferences.industries,
    ...profile.careerPreferences.vocationalInterests,
    profile.interestsPreferences.enjoyedActivities,
    profile.careerPreferences.workEnvironment,
    profile.goalsConstraints.shortTermGoals,
    profile.goalsConstraints.longTermGoals,
  ].filter((value) => value.trim().length > 0)

const profileSkills = (profile: CareerProfileData) =>
  [
    ...profile.skillsProficiencies.technicalSkills,
    ...profile.skillsProficiencies.nonTechnicalSkills,
    ...profile.skillsProficiencies.communicationSkills,
    ...profile.skillsProficiencies.problemSolvingAbilities,
    ...profile.skillsProficiencies.practicalSkills,
  ].filter((value) => value.trim().length > 0)

const matchesTerm = (values: string[], term: string) => {
  const normalizedTerm = normalize(term)
  if (normalizedTerm.length < 3) return false
  return values.some((value) => {
    const normalizedValue = normalize(value)
    if (normalizedValue.length < 3) return false
    return normalizedValue === normalizedTerm ||
      normalizedValue.includes(normalizedTerm) ||
      normalizedTerm.includes(normalizedValue)
  })
}

const interestScore = (profile: CareerProfileData, career: CareerOption) => {
  const values = profileInterests(profile)
  if (!values.length) return null
  const matched = career.interestTerms.filter((term) => matchesTerm(values, term))
  return { score: Math.round((matched.length / career.interestTerms.length) * 100), matched }
}

const skillScore = (profile: CareerProfileData, career: CareerOption) => {
  const values = profileSkills(profile)
  if (!values.length) return null
  const matched = career.requiredSkills.filter((skill) =>
    matchesTerm(values, skill.name) || skill.keywords.some((keyword) => matchesTerm(values, keyword)),
  )
  return {
    score: Math.round((matched.length / career.requiredSkills.length) * 100),
    matched: matched.map((skill) => skill.name),
    missing: career.requiredSkills.filter((skill) => !matched.includes(skill)).map((skill) => skill.name),
  }
}

const hasHigherEducationPlan = (value: string) =>
  ['yes', 'interested', 'open', 'maybe'].some((term) => normalize(value).includes(term))

const accessibilityScore = (profile: CareerProfileData, career: CareerOption) => {
  const level = normalize(profile.basicInformation.educationLevel)
  if (!level) return null
  const educationRank =
    /postgraduate|post graduate|master|doctoral|phd/.test(level) ? 5 :
      /graduate|bachelor|undergraduate|degree/.test(level) ? 3 :
        /diploma|vocational|certificate/.test(level) ? 2 :
          /higher secondary|senior secondary|12th|grade 12|high school/.test(level) ? 2 :
            /secondary|10th|grade 10/.test(level) ? 1 : null
  if (educationRank === null) return null
  if (educationRank >= career.minimumEducationRank) return 100
  if (hasHigherEducationPlan(profile.careerPreferences.higherEducationInterest)) return 70
  if (educationRank + 1 >= career.minimumEducationRank) return 50
  return 30
}

const opportunityInformationScore = (career: CareerOption) => {
  const details = [
    Boolean(career.qualification.trim()),
    career.requiredSkills.length > 0,
    career.pathways.length > 0,
    career.opportunities.length > 0,
  ]
  return Math.round((details.filter(Boolean).length / details.length) * 100)
}

const weightedScore = (dimensions: CareerDimensionScores) => {
  const personalizedKeys: CareerDimensionKey[] = [
    'interestMatch',
    'skillReadiness',
    'accessibility',
  ]
  const availablePersonalDimensions = personalizedKeys.filter((key) => dimensions[key].score !== null)
  const available = (Object.keys(careerDimensionWeights) as CareerDimensionKey[])
    .filter((key) => dimensions[key].score !== null)
  const scoreCoverage = available.reduce((sum, key) => sum + careerDimensionWeights[key], 0)
  if (availablePersonalDimensions.length < 2 || scoreCoverage === 0) {
    return { overallScore: null, scoreCoverage }
  }
  const weighted = available.reduce(
    (sum, key) => sum + (dimensions[key].score ?? 0) * careerDimensionWeights[key],
    0,
  )
  return {
    overallScore: Math.round(weighted / scoreCoverage),
    scoreCoverage,
  }
}

export const scoreCareer = (
  profile: CareerProfileData,
  career: CareerOption,
): CareerRecommendation => {
  const interest = interestScore(profile, career)
  const skills = skillScore(profile, career)
  const access = accessibilityScore(profile, career)
  const opportunity = opportunityInformationScore(career)
  const dimensions: CareerDimensionScores = {
    interestMatch: {
      score: interest?.score ?? null,
      explanation: interest
        ? `${interest.matched.length} of ${career.interestTerms.length} career themes overlap with information in your profile.`
        : 'Add interests, favourite subjects or career fields to assess this dimension.',
      improvement: interest?.matched.length
        ? `Explore the connection between ${interest.matched.slice(0, 3).join(', ')} and this career.`
        : 'Complete the interests section of your profile.',
    },
    skillReadiness: {
      score: skills?.score ?? null,
      explanation: skills
        ? `${skills.matched.length} of ${career.requiredSkills.length} skill areas are listed in your profile. This measures coverage, not proficiency.`
        : 'No current skills are listed, so readiness cannot be assessed yet.',
      improvement: skills?.missing.length
        ? `Consider developing: ${skills.missing.join(', ')}.`
        : 'Add skills you already use so this assessment can compare them.',
    },
    affordability: {
      score: null,
      explanation: 'No verified, location-specific course and training cost data is configured; a budget comparison would be unreliable.',
      improvement: 'Compare current fees from recognized local providers with your education budget before deciding.',
    },
    accessibility: {
      score: access,
      explanation: access === null
        ? 'Add your current education level to compare it with this pathway’s typical entry requirements.'
        : `Qualification readiness is estimated from your education level and whether you plan to continue studying (${access}/100). Location-specific entry rules are not verified.`,
      improvement: access === 100
        ? 'Check the current admission, licensing and experience requirements in your location.'
        : 'Review the listed qualification pathway with a local institution or career adviser.',
    },
    opportunityInformation: {
      score: opportunity,
      explanation: `${career.opportunities.length} example role types and ${career.pathways.length} learning routes are listed. This guide coverage is not a live vacancy or salary forecast.`,
      improvement: 'Check official local job notices and speak with people working in this field.',
    },
  }
  const { overallScore, scoreCoverage } = weightedScore(dimensions)
  const matchedSkills = skills?.matched ?? []
  const skillsToDevelop = skills?.missing ?? career.requiredSkills.map((skill) => skill.name)
  const explanationParts = [
    interest?.matched.length
      ? `Your profile connects through ${interest.matched.slice(0, 3).join(', ')}.`
      : 'Add more interests to explain how this path fits you.',
    skills?.matched.length
      ? `${skills.matched.length} relevant skill areas are already listed.`
      : 'Add your current skills to assess preparation.',
    `Typical route: ${career.qualification}`,
  ]

  return {
    career,
    overallScore,
    scoreCoverage,
    dimensions,
    matchedInterests: interest?.matched ?? [],
    matchedSkills,
    skillsToDevelop,
    explanation: explanationParts.join(' '),
    isAlternative: false,
    alternativeReason: null,
  }
}

export const generateCareerRecommendations = (
  profile: CareerProfileData,
): CareerRecommendation[] => {
  const recommendations = careerCatalog.map((career) => scoreCareer(profile, career))
  return recommendations.sort((a, b) => {
    const scoreDifference = (b.overallScore ?? -1) - (a.overallScore ?? -1)
    if (scoreDifference !== 0) return scoreDifference
    const interestDifference =
      (b.dimensions.interestMatch.score ?? -1) - (a.dimensions.interestMatch.score ?? -1)
    if (interestDifference !== 0) return interestDifference
    return a.career.title.localeCompare(b.career.title)
  })
}

export const generateAlternativePathways = (
  recommendations: CareerRecommendation[],
  preferredCareerSlug: string,
) => {
  const preferred = recommendations.find(({ career }) => career.slug === preferredCareerSlug)
  if (!preferred) return []
  const preferredSkills = new Set(preferred.career.requiredSkills.map(({ name }) => normalize(name)))
  const preferredTerms = preferred.career.interestTerms.map(normalize)

  return recommendations
    .filter(({ career }) => career.slug !== preferredCareerSlug)
    .map((recommendation) => {
      const sharedInterests = recommendation.career.interestTerms.filter((term) =>
        preferredTerms.includes(normalize(term)),
      )
      const hasShorterQualificationRoute =
        recommendation.career.minimumEducationRank < preferred.career.minimumEducationRank
      const hasFewerRequiredSkills =
        recommendation.career.requiredSkills.filter(
          ({ name }) => !preferredSkills.has(normalize(name)),
        ).length < preferred.career.requiredSkills.length
      const hasStrongProfileConnection =
        recommendation.matchedInterests.length > 0 || recommendation.matchedSkills.length > 0
      if (!hasStrongProfileConnection && !sharedInterests.length) return null

      const reasons = [
        recommendation.matchedInterests.length
          ? `matches your profile interests in ${recommendation.matchedInterests.slice(0, 2).join(', ')}`
          : '',
        hasShorterQualificationRoute ? 'has a lower typical education entry point' : '',
        hasFewerRequiredSkills ? 'has fewer new skill areas to prepare for' : '',
      ].filter(Boolean)
      return {
        ...recommendation,
        isAlternative: true,
        alternativeReason: reasons.length
          ? `Consider this alternative because it ${reasons.join(' and ')}.`
          : `This pathway shares ${sharedInterests.slice(0, 2).join(', ')} with your preferred career.`,
      }
    })
    .filter(
      (option): option is CareerRecommendation & { alternativeReason: string } => option !== null,
    )
    .sort((a, b) => {
      const scoreDifference = (b.overallScore ?? -1) - (a.overallScore ?? -1)
      if (scoreDifference !== 0) return scoreDifference
      return a.career.title.localeCompare(b.career.title)
    })
}

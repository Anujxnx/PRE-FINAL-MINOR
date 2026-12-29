export interface BasicInformation {
  fullName: string
  age: string
  gender: string
  educationLevel: string
  currentCourse: string
  institution: string
  location: string
  preferredLanguage: string
}

export interface InterestsPreferences {
  areasOfInterest: string[]
  favoriteSubjects: string[]
  hobbies: string[]
  enjoyedActivities: string
  learningStyle: string
  strengths: string[]
  workingPreferences: string[]
}

export interface SkillsProficiencies {
  technicalSkills: string[]
  nonTechnicalSkills: string[]
  communicationSkills: string[]
  problemSolvingAbilities: string[]
  practicalSkills: string[]
  proficiencyLevel: string
  skillsToDevelop: string[]
}

export interface CareerPreferences {
  careerFields: string[]
  industries: string[]
  sectorPreference: string
  employmentPreference: string
  higherEducationInterest: string
  vocationalInterests: string[]
  workEnvironment: string
}

export interface GoalsConstraints {
  shortTermGoals: string
  longTermGoals: string
  expectedSalaryRange: string
  studyDuration: string
  learningTime: string
  educationBudget: string
  studyLocation: string
  willingToRelocate: string
}

export interface FamilyPerspectives {
  preferredCareerDirection: string
  educationBudget: string
  financialConstraints: string
  preferredStudyLocation: string
  expectations: string
  employmentConsiderations: string
  additionalConcerns: string
}

export interface CareerProfileData {
  basicInformation: BasicInformation
  interestsPreferences: InterestsPreferences
  skillsProficiencies: SkillsProficiencies
  careerPreferences: CareerPreferences
  goalsConstraints: GoalsConstraints
  familyPerspectives: FamilyPerspectives
}

export interface CareerProfileRecord {
  id: string
  user_id: string
  basic_information: Partial<BasicInformation> | null
  interests_preferences: Partial<InterestsPreferences> | null
  skills_proficiencies: Partial<SkillsProficiencies> | null
  career_preferences: Partial<CareerPreferences> | null
  goals_constraints: Partial<GoalsConstraints> | null
  family_perspectives: Partial<FamilyPerspectives> | null
  onboarding_completed: boolean
  current_step: number
  created_at: string
  updated_at: string
}

export const createEmptyCareerProfile = (fullName = ''): CareerProfileData => ({
  basicInformation: {
    fullName,
    age: '',
    gender: '',
    educationLevel: '',
    currentCourse: '',
    institution: '',
    location: '',
    preferredLanguage: '',
  },
  interestsPreferences: {
    areasOfInterest: [],
    favoriteSubjects: [],
    hobbies: [],
    enjoyedActivities: '',
    learningStyle: '',
    strengths: [],
    workingPreferences: [],
  },
  skillsProficiencies: {
    technicalSkills: [],
    nonTechnicalSkills: [],
    communicationSkills: [],
    problemSolvingAbilities: [],
    practicalSkills: [],
    proficiencyLevel: '',
    skillsToDevelop: [],
  },
  careerPreferences: {
    careerFields: [],
    industries: [],
    sectorPreference: '',
    employmentPreference: '',
    higherEducationInterest: '',
    vocationalInterests: [],
    workEnvironment: '',
  },
  goalsConstraints: {
    shortTermGoals: '',
    longTermGoals: '',
    expectedSalaryRange: '',
    studyDuration: '',
    learningTime: '',
    educationBudget: '',
    studyLocation: '',
    willingToRelocate: '',
  },
  familyPerspectives: {
    preferredCareerDirection: '',
    educationBudget: '',
    financialConstraints: '',
    preferredStudyLocation: '',
    expectations: '',
    employmentConsiderations: '',
    additionalConcerns: '',
  },
})

export const getCareerProfileData = (
  record: CareerProfileRecord | null,
  fallbackName = '',
): CareerProfileData => {
  const empty = createEmptyCareerProfile(fallbackName)

  return {
    basicInformation: {
      ...empty.basicInformation,
      ...record?.basic_information,
      fullName: record?.basic_information?.fullName || fallbackName,
    },
    interestsPreferences: {
      ...empty.interestsPreferences,
      ...record?.interests_preferences,
    },
    skillsProficiencies: {
      ...empty.skillsProficiencies,
      ...record?.skills_proficiencies,
    },
    careerPreferences: {
      ...empty.careerPreferences,
      ...record?.career_preferences,
    },
    goalsConstraints: {
      ...empty.goalsConstraints,
      ...record?.goals_constraints,
    },
    familyPerspectives: {
      ...empty.familyPerspectives,
      ...record?.family_perspectives,
    },
  }
}

import React, { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleHelp,
  GraduationCap,
  Heart,
  Lightbulb,
  LoaderCircle,
  Save,
  Sparkles,
  UserRound,
  BriefcaseBusiness,
} from 'lucide-react'
import { Button } from '../ui/Button'
import { TagField } from './TagField'
import {
  getCareerProfileData,
  type BasicInformation,
  type CareerPreferences,
  type CareerProfileData,
  type CareerProfileRecord,
  type FamilyPerspectives,
  type GoalsConstraints,
  type InterestsPreferences,
  type SkillsProficiencies,
} from '../../types/careerProfile'

interface CareerOnboardingProps {
  initialProfile: CareerProfileRecord | null
  initialName: string
  isCompleted: boolean
  onSave: (
    profile: CareerProfileData,
    completed: boolean,
    currentStep: number,
  ) => Promise<CareerProfileRecord>
  onComplete: () => void
  onCancel?: () => void
}

const steps = [
  { title: 'Basic Information', icon: UserRound },
  { title: 'Interests & Preferences', icon: Sparkles },
  { title: 'Skills & Proficiencies', icon: Lightbulb },
  { title: 'Career Preferences', icon: BriefcaseBusiness },
  { title: 'Goals & Constraints', icon: GraduationCap },
  { title: 'Family Perspectives', icon: Heart },
]

const interestOptions = [
  'Technology',
  'Science',
  'Business',
  'Healthcare',
  'Arts & Design',
  'Education',
  'Environment',
  'Public Service',
  'Law',
  'Media',
  'Research',
  'Finance',
]
const subjectOptions = [
  'Mathematics',
  'Physics',
  'Biology',
  'Chemistry',
  'Computer Science',
  'Economics',
  'Literature',
  'History',
  'Psychology',
  'Art',
]
const skillOptions = [
  'Critical thinking',
  'Research',
  'Teamwork',
  'Adaptability',
  'Leadership',
  'Time management',
  'Data analysis',
  'Writing',
]
const careerOptions = [
  'Engineering',
  'Healthcare',
  'Technology',
  'Business',
  'Design',
  'Education',
  'Research',
  'Public service',
  'Law',
  'Creative industries',
]
const industryOptions = [
  'Information technology',
  'Healthcare',
  'Education',
  'Finance',
  'Manufacturing',
  'Media',
  'Government',
  'Energy',
  'Agriculture',
  'Consulting',
]

const educationLevels = [
  'Secondary school',
  'Higher secondary',
  'Diploma',
  'Undergraduate',
  'Postgraduate',
  'Doctoral',
  'Other',
]
const languages = ['English', 'Hindi', 'Bengali', 'Gujarati', 'Kannada', 'Malayalam', 'Marathi', 'Tamil', 'Telugu', 'Other']

export const CareerOnboarding: React.FC<CareerOnboardingProps> = ({
  initialProfile,
  initialName,
  isCompleted,
  onSave,
  onComplete,
  onCancel,
}) => {
  const [profile, setProfile] = useState(() =>
    getCareerProfileData(initialProfile, initialName),
  )
  const [stepIndex, setStepIndex] = useState(() =>
    initialProfile && !initialProfile.onboarding_completed
      ? Math.min(5, Math.max(0, initialProfile.current_step - 1))
      : 0,
  )
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const clearStatus = () => {
    setErrorMessage(null)
    setSaveMessage(null)
  }

  const updateBasic = (field: keyof BasicInformation, value: string) => {
    clearStatus()
    setFieldErrors((current) => ({ ...current, [field]: '' }))
    setProfile((current) => ({
      ...current,
      basicInformation: { ...current.basicInformation, [field]: value },
    }))
  }

  const updateInterests = <K extends keyof InterestsPreferences>(
    field: K,
    value: InterestsPreferences[K],
  ) => {
    clearStatus()
    setProfile((current) => ({
      ...current,
      interestsPreferences: { ...current.interestsPreferences, [field]: value },
    }))
  }

  const updateSkills = <K extends keyof SkillsProficiencies>(
    field: K,
    value: SkillsProficiencies[K],
  ) => {
    clearStatus()
    setProfile((current) => ({
      ...current,
      skillsProficiencies: { ...current.skillsProficiencies, [field]: value },
    }))
  }

  const updateCareer = <K extends keyof CareerPreferences>(
    field: K,
    value: CareerPreferences[K],
  ) => {
    clearStatus()
    setProfile((current) => ({
      ...current,
      careerPreferences: { ...current.careerPreferences, [field]: value },
    }))
  }

  const updateGoals = <K extends keyof GoalsConstraints>(
    field: K,
    value: GoalsConstraints[K],
  ) => {
    clearStatus()
    setProfile((current) => ({
      ...current,
      goalsConstraints: { ...current.goalsConstraints, [field]: value },
    }))
  }

  const updateFamily = <K extends keyof FamilyPerspectives>(
    field: K,
    value: FamilyPerspectives[K],
  ) => {
    clearStatus()
    setProfile((current) => ({
      ...current,
      familyPerspectives: { ...current.familyPerspectives, [field]: value },
    }))
  }

  const validateBasicInformation = () => {
    const basic = profile.basicInformation
    const nextErrors: Record<string, string> = {}

    if (!basic.fullName.trim()) nextErrors.fullName = 'Enter your full name.'
    if (!basic.age.trim()) {
      nextErrors.age = 'Enter your age.'
    } else if (!Number.isInteger(Number(basic.age)) || Number(basic.age) < 13 || Number(basic.age) > 120) {
      nextErrors.age = 'Enter an age between 13 and 120.'
    }
    if (!basic.educationLevel) nextErrors.educationLevel = 'Choose your current education level.'
    if (!basic.currentCourse.trim()) nextErrors.currentCourse = 'Enter your current course or stream.'

    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const persist = async (
    completed: boolean,
    currentStep: number,
    afterSave?: () => void,
  ) => {
    setIsSaving(true)
    setErrorMessage(null)
    setSaveMessage(null)

    try {
      await onSave(profile, completed, currentStep)
      setSaveMessage(
        completed
          ? 'Your career profile is complete and saved.'
          : 'Your progress has been saved to your account.',
      )
      afterSave?.()
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'We could not save your profile. Please try again.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleNext = async () => {
    if (stepIndex === 0 && !validateBasicInformation()) {
      setErrorMessage('Please review the highlighted required fields.')
      return
    }

    if (stepIndex === steps.length - 1) {
      if (!validateBasicInformation()) {
        setStepIndex(0)
        setErrorMessage('Complete the required basic information before finishing.')
        return
      }
      await persist(true, steps.length, onComplete)
      return
    }

    await persist(isCompleted, stepIndex + 2, () => {
      setStepIndex((current) => current + 1)
      setFieldErrors({})
    })
  }

  const renderStep = () => {
    switch (stepIndex) {
      case 0:
        return (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <InputField
              label="Full name"
              required
              value={profile.basicInformation.fullName}
              onChange={(value) => updateBasic('fullName', value)}
              error={fieldErrors.fullName}
              placeholder="Your name"
            />
            <InputField
              label="Age"
              required
              type="number"
              min={13}
              max={120}
              value={profile.basicInformation.age}
              onChange={(value) => updateBasic('age', value)}
              error={fieldErrors.age}
              placeholder="Your age"
            />
            <SelectField
              label="Gender"
              value={profile.basicInformation.gender}
              onChange={(value) => updateBasic('gender', value)}
              options={['Woman', 'Man', 'Non-binary', 'Prefer not to say', 'Self-describe']}
            />
            <SelectField
              label="Current education level"
              required
              value={profile.basicInformation.educationLevel}
              onChange={(value) => updateBasic('educationLevel', value)}
              options={educationLevels}
              error={fieldErrors.educationLevel}
            />
            <InputField
              label="Current course / stream"
              required
              value={profile.basicInformation.currentCourse}
              onChange={(value) => updateBasic('currentCourse', value)}
              error={fieldErrors.currentCourse}
              placeholder="e.g. Computer Science"
            />
            <InputField
              label="College / institution"
              value={profile.basicInformation.institution}
              onChange={(value) => updateBasic('institution', value)}
              placeholder="Institution name"
            />
            <InputField
              label="Location"
              value={profile.basicInformation.location}
              onChange={(value) => updateBasic('location', value)}
              placeholder="City, region or country"
            />
            <SelectField
              label="Preferred language"
              value={profile.basicInformation.preferredLanguage}
              onChange={(value) => updateBasic('preferredLanguage', value)}
              options={languages}
            />
          </div>
        )
      case 1:
        return (
          <div className="grid grid-cols-1 gap-7 xl:grid-cols-2">
            <TagField
              label="Areas of interest"
              description="Select all that appeal to you, or add your own."
              value={profile.interestsPreferences.areasOfInterest}
              options={interestOptions}
              onChange={(value) => updateInterests('areasOfInterest', value)}
            />
            <TagField
              label="Favourite subjects"
              value={profile.interestsPreferences.favoriteSubjects}
              options={subjectOptions}
              onChange={(value) => updateInterests('favoriteSubjects', value)}
            />
            <TagField
              label="Hobbies"
              value={profile.interestsPreferences.hobbies}
              options={['Reading', 'Sports', 'Music', 'Cooking', 'Travel', 'Photography', 'Gaming', 'Volunteering']}
              onChange={(value) => updateInterests('hobbies', value)}
            />
            <TagField
              label="Personal strengths"
              value={profile.interestsPreferences.strengths}
              options={skillOptions}
              onChange={(value) => updateInterests('strengths', value)}
            />
            <TextAreaField
              label="Activities you enjoy"
              value={profile.interestsPreferences.enjoyedActivities}
              onChange={(value) => updateInterests('enjoyedActivities', value)}
              placeholder="Projects, clubs, volunteering, or activities you enjoy"
            />
            <SelectField
              label="Preferred learning style"
              value={profile.interestsPreferences.learningStyle}
              onChange={(value) => updateInterests('learningStyle', value)}
              options={['Hands-on practice', 'Visual learning', 'Reading and writing', 'Discussion', 'Step-by-step guidance', 'A mix of styles']}
            />
            <TagField
              label="Working preferences"
              value={profile.interestsPreferences.workingPreferences}
              options={['Working independently', 'Collaborating with a team', 'Leading a group', 'Flexible schedule', 'Structured routine', 'Remote work']}
              onChange={(value) => updateInterests('workingPreferences', value)}
            />
          </div>
        )
      case 2:
        return (
          <div className="grid grid-cols-1 gap-7 xl:grid-cols-2">
            <TagField
              label="Technical skills"
              value={profile.skillsProficiencies.technicalSkills}
              options={['Programming', 'Data analysis', 'Design tools', 'Spreadsheets', 'Laboratory methods', 'Digital marketing']}
              onChange={(value) => updateSkills('technicalSkills', value)}
            />
            <TagField
              label="Non-technical skills"
              value={profile.skillsProficiencies.nonTechnicalSkills}
              options={['Leadership', 'Teamwork', 'Time management', 'Adaptability', 'Organization', 'Creativity']}
              onChange={(value) => updateSkills('nonTechnicalSkills', value)}
            />
            <TagField
              label="Communication skills"
              value={profile.skillsProficiencies.communicationSkills}
              options={['Public speaking', 'Writing', 'Active listening', 'Presentation', 'Negotiation', 'Languages']}
              onChange={(value) => updateSkills('communicationSkills', value)}
            />
            <TagField
              label="Problem-solving abilities"
              value={profile.skillsProficiencies.problemSolvingAbilities}
              options={['Critical thinking', 'Research', 'Logical reasoning', 'Troubleshooting', 'Decision-making']}
              onChange={(value) => updateSkills('problemSolvingAbilities', value)}
            />
            <TagField
              label="Practical skills"
              value={profile.skillsProficiencies.practicalSkills}
              options={['First aid', 'Equipment handling', 'Crafts', 'Financial planning', 'Event planning', 'Field work']}
              onChange={(value) => updateSkills('practicalSkills', value)}
            />
            <SelectField
              label="Current overall proficiency"
              value={profile.skillsProficiencies.proficiencyLevel}
              onChange={(value) => updateSkills('proficiencyLevel', value)}
              options={['Beginner', 'Developing', 'Intermediate', 'Advanced']}
            />
            <TagField
              label="Skills you want to develop"
              value={profile.skillsProficiencies.skillsToDevelop}
              options={skillOptions}
              onChange={(value) => updateSkills('skillsToDevelop', value)}
            />
          </div>
        )
      case 3:
        return (
          <div className="grid grid-cols-1 gap-7 xl:grid-cols-2">
            <TagField
              label="Preferred career fields"
              value={profile.careerPreferences.careerFields}
              options={careerOptions}
              onChange={(value) => updateCareer('careerFields', value)}
            />
            <TagField
              label="Preferred industries"
              value={profile.careerPreferences.industries}
              options={industryOptions}
              onChange={(value) => updateCareer('industries', value)}
            />
            <SelectField
              label="Sector preference"
              value={profile.careerPreferences.sectorPreference}
              onChange={(value) => updateCareer('sectorPreference', value)}
              options={['Government', 'Private sector', 'Either', 'Not sure yet']}
            />
            <SelectField
              label="Job or entrepreneurship"
              value={profile.careerPreferences.employmentPreference}
              onChange={(value) => updateCareer('employmentPreference', value)}
              options={['A job', 'Entrepreneurship', 'Open to both', 'Not sure yet']}
            />
            <SelectField
              label="Interested in higher education?"
              value={profile.careerPreferences.higherEducationInterest}
              onChange={(value) => updateCareer('higherEducationInterest', value)}
              options={['Yes', 'No', 'Maybe']}
            />
            <TagField
              label="Vocational and skill-based interests"
              value={profile.careerPreferences.vocationalInterests}
              options={['Apprenticeship', 'Trade skills', 'Professional certification', 'Short courses', 'On-the-job training']}
              onChange={(value) => updateCareer('vocationalInterests', value)}
            />
            <SelectField
              label="Preferred work environment"
              value={profile.careerPreferences.workEnvironment}
              onChange={(value) => updateCareer('workEnvironment', value)}
              options={['Office-based', 'Remote', 'Hybrid', 'Outdoors / field-based', 'Laboratory / workshop', 'Flexible']}
            />
          </div>
        )
      case 4:
        return (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <TextAreaField
              label="Short-term career goals"
              value={profile.goalsConstraints.shortTermGoals}
              onChange={(value) => updateGoals('shortTermGoals', value)}
              placeholder="What would you like to achieve in the next 1–3 years?"
            />
            <TextAreaField
              label="Long-term career goals"
              value={profile.goalsConstraints.longTermGoals}
              onChange={(value) => updateGoals('longTermGoals', value)}
              placeholder="What would you like your career to look like?"
            />
            <InputField
              label="Expected salary range"
              value={profile.goalsConstraints.expectedSalaryRange}
              onChange={(value) => updateGoals('expectedSalaryRange', value)}
              placeholder="Optional; include currency if known"
            />
            <SelectField
              label="Preferred study duration"
              value={profile.goalsConstraints.studyDuration}
              onChange={(value) => updateGoals('studyDuration', value)}
              options={['Under 6 months', '6–12 months', '1–2 years', '3–4 years', 'More than 4 years', 'Flexible']}
            />
            <InputField
              label="Available time for learning"
              value={profile.goalsConstraints.learningTime}
              onChange={(value) => updateGoals('learningTime', value)}
              placeholder="e.g. 5 hours per week"
            />
            <InputField
              label="Budget for education and training"
              value={profile.goalsConstraints.educationBudget}
              onChange={(value) => updateGoals('educationBudget', value)}
              placeholder="Optional; include currency if known"
            />
            <InputField
              label="Preferred study location"
              value={profile.goalsConstraints.studyLocation}
              onChange={(value) => updateGoals('studyLocation', value)}
              placeholder="Location or online"
            />
            <SelectField
              label="Willingness to relocate"
              value={profile.goalsConstraints.willingToRelocate}
              onChange={(value) => updateGoals('willingToRelocate', value)}
              options={['Yes', 'No', 'Maybe, depending on the opportunity']}
            />
          </div>
        )
      default:
        return (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <TextAreaField
              label="Family's preferred career direction"
              value={profile.familyPerspectives.preferredCareerDirection}
              onChange={(value) => updateFamily('preferredCareerDirection', value)}
              placeholder="Share any career direction your family prefers"
            />
            <InputField
              label="Family education budget"
              value={profile.familyPerspectives.educationBudget}
              onChange={(value) => updateFamily('educationBudget', value)}
              placeholder="Optional; include currency if known"
            />
            <TextAreaField
              label="Financial constraints"
              value={profile.familyPerspectives.financialConstraints}
              onChange={(value) => updateFamily('financialConstraints', value)}
              placeholder="Any financial factors to consider?"
            />
            <InputField
              label="Preferred study location"
              value={profile.familyPerspectives.preferredStudyLocation}
              onChange={(value) => updateFamily('preferredStudyLocation', value)}
              placeholder="Location or online"
            />
            <TextAreaField
              label="Family expectations"
              value={profile.familyPerspectives.expectations}
              onChange={(value) => updateFamily('expectations', value)}
              placeholder="What does your family hope for?"
            />
            <TextAreaField
              label="Employment-related considerations"
              value={profile.familyPerspectives.employmentConsiderations}
              onChange={(value) => updateFamily('employmentConsiderations', value)}
              placeholder="Any expectations or constraints related to work?"
            />
            <TextAreaField
              label="Additional family concerns"
              value={profile.familyPerspectives.additionalConcerns}
              onChange={(value) => updateFamily('additionalConcerns', value)}
              placeholder="Anything else you would like us to consider?"
            />
          </div>
        )
    }
  }

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-theme-teal">
            Career profile
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-theme-text sm:text-3xl">
            {isCompleted ? 'Edit your profile' : 'Build your career profile'}
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Your answers help you organize your next steps. You can skip optional questions and return later.
          </p>
        </div>
        {onCancel && (
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={isSaving}>
            Cancel editing
          </Button>
        )}
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-[minmax(220px,0.28fr)_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-white/80 bg-white/75 p-4 shadow-sm shadow-theme-teal/[0.03] backdrop-blur-lg sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-theme-text">Your progress</h2>
            <span className="text-xs font-semibold text-theme-teal">
              Step {stepIndex + 1} of {steps.length}
            </span>
          </div>
          <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-1">
            {steps.map((step, index) => {
              const StepIcon = step.icon
              const isCurrent = index === stepIndex
              const isPast = index < stepIndex
              return (
                <li
                  key={step.title}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`flex min-w-0 items-center gap-2 rounded-xl border p-2 text-left transition-colors sm:flex-col sm:justify-center sm:gap-1.5 lg:flex-row lg:justify-start lg:gap-3 lg:p-3 ${
                    isCurrent
                      ? 'border-theme-teal/30 bg-theme-teal/5 text-theme-teal'
                      : 'border-transparent text-stone-500'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      isPast
                        ? 'bg-theme-teal text-theme-text'
                        : isCurrent
                          ? 'bg-theme-teal/10 text-theme-teal'
                          : 'bg-theme-soft-teal/60 text-stone-500'
                    }`}
                  >
                    {isPast ? <Check className="h-4 w-4" /> : <StepIcon className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0 text-[10px] font-semibold leading-tight sm:text-center lg:text-left lg:text-xs">
                    {step.title}
                  </span>
                </li>
              )
            })}
          </ol>
        </aside>

        <section className="min-w-0 rounded-2xl border border-white/85 bg-white/85 p-4 shadow-lg shadow-theme-teal/[0.05] backdrop-blur-xl sm:p-6 lg:p-8">
          <div className="mb-6 border-b border-theme-border pb-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-theme-teal">
              <CircleHelp className="h-4 w-4" />
              <span>Step {stepIndex + 1}</span>
              <span aria-hidden="true">·</span>
              <span>Required fields are marked</span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-theme-text sm:text-2xl">
              {steps[stepIndex].title}
            </h2>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              void handleNext()
            }}
          >
            {renderStep()}

            <div className="mt-8 border-t border-theme-border pt-5">
              {errorMessage && (
                <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {errorMessage}
                </p>
              )}
              {saveMessage && (
                <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  {saveMessage}
                </p>
              )}
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    disabled={stepIndex === 0 || isSaving}
                    onClick={() => {
                      clearStatus()
                      setStepIndex((current) => Math.max(0, current - 1))
                    }}
                    icon={<ArrowLeft className="h-4 w-4" />}
                  >
                    Previous
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    disabled={isSaving}
                    onClick={() => void persist(isCompleted, stepIndex + 1)}
                    icon={isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  >
                    Save progress
                  </Button>
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={isSaving}
                  icon={
                    isSaving
                      ? <LoaderCircle className="h-4 w-4 animate-spin" />
                      : stepIndex === steps.length - 1
                        ? <Check className="h-4 w-4" />
                        : <ArrowRight className="h-4 w-4" />
                  }
                >
                  {isSaving
                    ? 'Saving...'
                    : stepIndex === steps.length - 1
                      ? 'Complete profile'
                      : 'Save & continue'}
                </Button>
              </div>
            </div>
          </form>
        </section>
      </div>
    </div>
  )
}

interface InputFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  min?: number
  max?: number
  required?: boolean
  error?: string
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  min,
  max,
  required = false,
  error,
}) => {
  const inputId = React.useId()
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-semibold text-theme-text">
        {label}{required && <span className="ml-1 text-theme-teal" aria-hidden="true">*</span>}
        {!required && <>{' '}<span className="text-xs font-normal text-stone-400">Optional</span></>}
      </label>
      <input
        id={inputId}
        type={type}
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-theme-text outline-none transition placeholder:text-stone-400 focus:ring-2 ${
          error
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
            : 'border-theme-border focus:border-theme-teal focus:ring-theme-teal/15'
        }`}
      />
      {error && <p id={`${inputId}-error`} className="text-xs text-rose-600">{error}</p>}
    </div>
  )
}

interface SelectFieldProps {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
  required?: boolean
  error?: string
}

const SelectField: React.FC<SelectFieldProps> = ({
  label,
  value,
  options,
  onChange,
  required = false,
  error,
}) => {
  const inputId = React.useId()
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-semibold text-theme-text">
        {label}{required && <span className="ml-1 text-theme-teal" aria-hidden="true">*</span>}
        {!required && <>{' '}<span className="text-xs font-normal text-stone-400">Optional</span></>}
      </label>
      <select
        id={inputId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-theme-text outline-none transition focus:ring-2 ${
          error
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
            : 'border-theme-border focus:border-theme-teal focus:ring-theme-teal/15'
        }`}
      >
        <option value="">Choose an option</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
      {error && <p id={`${inputId}-error`} className="text-xs text-rose-600">{error}</p>}
    </div>
  )
}

interface TextAreaFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

const TextAreaField: React.FC<TextAreaFieldProps> = ({
  label,
  value,
  onChange,
  placeholder,
}) => {
  const inputId = React.useId()
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-semibold text-theme-text">
        {label}{' '}<span className="text-xs font-normal text-stone-400">Optional</span>
      </label>
      <textarea
        id={inputId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={3}
        maxLength={1200}
        className="w-full resize-y rounded-xl border border-theme-border bg-white px-3.5 py-2.5 text-sm text-theme-text outline-none transition placeholder:text-stone-400 focus:border-theme-teal focus:ring-2 focus:ring-theme-teal/15"
      />
    </div>
  )
}

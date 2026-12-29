import React from 'react'
import { CheckCircle2, PencilLine } from 'lucide-react'
import { Button } from '../ui/Button'
import type { CareerProfileRecord } from '../../types/careerProfile'

interface CareerProfileSummaryProps {
  profile: CareerProfileRecord
  onEdit: () => void
}

type ProfileValue = string | string[] | undefined

const formatValue = (value: ProfileValue) => {
  if (Array.isArray(value)) return value.length ? value.join(', ') : ''
  return value?.trim() ?? ''
}

export const CareerProfileSummary: React.FC<CareerProfileSummaryProps> = ({
  profile,
  onEdit,
}) => {
  const sections: Array<{ title: string; rows: Array<[string, ProfileValue]> }> = [
    {
      title: 'Basic information',
      rows: [
        ['Full name', profile.basic_information?.fullName],
        ['Age', profile.basic_information?.age],
        ['Gender', profile.basic_information?.gender],
        ['Education level', profile.basic_information?.educationLevel],
        ['Course / stream', profile.basic_information?.currentCourse],
        ['College / institution', profile.basic_information?.institution],
        ['Location', profile.basic_information?.location],
        ['Preferred language', profile.basic_information?.preferredLanguage],
      ],
    },
    {
      title: 'Interests & personal preferences',
      rows: [
        ['Areas of interest', profile.interests_preferences?.areasOfInterest],
        ['Favourite subjects', profile.interests_preferences?.favoriteSubjects],
        ['Hobbies', profile.interests_preferences?.hobbies],
        ['Activities', profile.interests_preferences?.enjoyedActivities],
        ['Learning style', profile.interests_preferences?.learningStyle],
        ['Personal strengths', profile.interests_preferences?.strengths],
        ['Working preferences', profile.interests_preferences?.workingPreferences],
      ],
    },
    {
      title: 'Skills & proficiencies',
      rows: [
        ['Technical skills', profile.skills_proficiencies?.technicalSkills],
        ['Non-technical skills', profile.skills_proficiencies?.nonTechnicalSkills],
        ['Communication skills', profile.skills_proficiencies?.communicationSkills],
        ['Problem-solving', profile.skills_proficiencies?.problemSolvingAbilities],
        ['Practical skills', profile.skills_proficiencies?.practicalSkills],
        ['Current proficiency', profile.skills_proficiencies?.proficiencyLevel],
        ['Skills to develop', profile.skills_proficiencies?.skillsToDevelop],
      ],
    },
    {
      title: 'Career preferences',
      rows: [
        ['Career fields', profile.career_preferences?.careerFields],
        ['Industries', profile.career_preferences?.industries],
        ['Sector preference', profile.career_preferences?.sectorPreference],
        ['Employment preference', profile.career_preferences?.employmentPreference],
        ['Higher education', profile.career_preferences?.higherEducationInterest],
        ['Vocational interests', profile.career_preferences?.vocationalInterests],
        ['Work environment', profile.career_preferences?.workEnvironment],
      ],
    },
    {
      title: 'Goals & practical constraints',
      rows: [
        ['Short-term goals', profile.goals_constraints?.shortTermGoals],
        ['Long-term goals', profile.goals_constraints?.longTermGoals],
        ['Expected salary range', profile.goals_constraints?.expectedSalaryRange],
        ['Study duration', profile.goals_constraints?.studyDuration],
        ['Learning time', profile.goals_constraints?.learningTime],
        ['Education budget', profile.goals_constraints?.educationBudget],
        ['Study location', profile.goals_constraints?.studyLocation],
        ['Willing to relocate', profile.goals_constraints?.willingToRelocate],
      ],
    },
    {
      title: 'Family perspectives',
      rows: [
        ['Preferred career direction', profile.family_perspectives?.preferredCareerDirection],
        ['Family education budget', profile.family_perspectives?.educationBudget],
        ['Financial constraints', profile.family_perspectives?.financialConstraints],
        ['Preferred study location', profile.family_perspectives?.preferredStudyLocation],
        ['Family expectations', profile.family_perspectives?.expectations],
        ['Employment considerations', profile.family_perspectives?.employmentConsiderations],
        ['Additional concerns', profile.family_perspectives?.additionalConcerns],
      ],
    },
  ]

  return (
    <section className="w-full space-y-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-white/85 bg-white/85 p-5 shadow-lg shadow-theme-teal/[0.05] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-theme-text sm:text-2xl">Career profile</h1>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                Complete
              </span>
            </div>
            <p className="mt-1 text-sm text-stone-600">
              Your information is saved privately to your student account.
            </p>
            <p className="mt-1 text-xs text-stone-400">
              Last saved {new Date(profile.updated_at).toLocaleDateString()}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="md"
          onClick={onEdit}
          icon={<PencilLine className="h-4 w-4 text-theme-teal" />}
        >
          Edit profile
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {sections.map((section) => {
          const rows = section.rows
            .map(([label, value]) => [label, formatValue(value)] as const)
            .filter(([, value]) => value.length > 0)

          return (
            <section
              key={section.title}
              className="min-w-0 rounded-2xl border border-white/85 bg-white/80 p-5 shadow-sm shadow-theme-teal/[0.03] backdrop-blur-lg sm:p-6"
            >
              <h2 className="mb-4 text-base font-bold text-theme-text">{section.title}</h2>
              {rows.length ? (
                <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                  {rows.map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-stone-400">
                        {label}
                      </dt>
                      <dd className="mt-1 break-words text-sm leading-relaxed text-theme-text">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-sm text-stone-500">No information shared in this section.</p>
              )}
            </section>
          )
        })}
      </div>
    </section>
  )
}

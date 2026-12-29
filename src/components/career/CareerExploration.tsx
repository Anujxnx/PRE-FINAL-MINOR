import React, { useMemo, useState } from 'react'
import { ArrowUpRight, GraduationCap, Search } from 'lucide-react'
import { careerCatalog, careerCategories } from '../../lib/careerCatalog'
import type { CareerRecommendation } from '../../types/careerInsights'

interface CareerExplorationProps {
  recommendations: CareerRecommendation[]
  onAssessCareer: (slug: string) => void
}

export const CareerExploration: React.FC<CareerExplorationProps> = ({
  recommendations,
  onAssessCareer,
}) => {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>('All careers')
  const scores = useMemo(
    () => new Map(recommendations.map((item) => [item.career.slug, item.overallScore])),
    [recommendations],
  )
  const visibleCareers = careerCatalog.filter((career) => {
    const matchesCategory = category === 'All careers' || career.category === category
    const searchText = [
      career.title,
      career.category,
      career.description,
      career.qualification,
      ...career.interestTerms,
      ...career.opportunities,
      ...career.requiredSkills.map((skill) => skill.name),
    ].join(' ').toLowerCase()
    return matchesCategory && searchText.includes(query.trim().toLowerCase())
  })

  return (
    <section className="space-y-5">
      <div className="teal-gradient rounded-2xl border border-theme-border/70 p-5 text-theme-text shadow-lg shadow-theme-text/10 sm:p-7">
        <div className="rounded-xl bg-white/75 p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-theme-text/90">
                <GraduationCap className="h-4 w-4" /> Career guide
              </span>
              <h1 className="mt-2 text-2xl font-extrabold text-theme-text sm:text-3xl">Explore career pathways</h1>
              <p className="mt-2 max-w-3xl rounded-lg bg-white/75 p-3 text-sm leading-relaxed text-theme-text">
                Review example qualifications, skills, study routes and entry-level opportunities. Durations are broad estimates;
                local licensing, admissions and hiring requirements can differ.
              </p>
            </div>
            <label className="relative block w-full lg:max-w-sm">
              <span className="sr-only">Search careers</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search roles, skills or fields"
                className="w-full rounded-xl border border-theme-border bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-theme-teal focus:ring-2 focus:ring-theme-teal/15"
              />
            </label>
          </div>
          <div className="mt-5 flex gap-2 overflow-x-auto pb-1" aria-label="Career categories">
            {['All careers', ...careerCategories].map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
                className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                  category === item
                    ? 'border-white bg-white text-theme-text'
                    : 'border-theme-border bg-white/60 text-theme-text hover:border-theme-teal hover:bg-white/85'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {visibleCareers.length ? (
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {visibleCareers.map((career) => (
            <article key={career.slug} className="min-w-0 rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-theme-soft-teal/70 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-theme-teal">{career.category}</span>
                {scores.get(career.slug) !== null && scores.has(career.slug) && (
                  <span className="text-xs font-bold text-stone-500">
                    Profile score: {scores.get(career.slug) === null ? 'not ready' : `${scores.get(career.slug)}/100`}
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-lg font-extrabold text-theme-text">{career.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{career.description}</p>
              <dl className="mt-4 space-y-3">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-stone-500">Typical qualification</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-stone-700">{career.qualification}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-stone-500">Skills to explore</dt>
                  <dd className="mt-1 flex flex-wrap gap-1.5">
                    {career.requiredSkills.map((skill) => (
                      <span key={skill.name} className="rounded-full bg-theme-soft-teal px-2.5 py-1 text-xs text-stone-700">{skill.name}</span>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-stone-500">Example learning routes</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-stone-700">{career.pathways.join(' · ')}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-stone-500">Estimated preparation time</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-stone-700">{career.learningDuration}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-stone-500">Example opportunities</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-stone-700">{career.opportunities.join(' · ')}</dd>
                </div>
              </dl>
              <div className="mt-4 rounded-xl border border-theme-border bg-theme-soft-lemon/80 p-3">
                <p className="text-xs font-bold text-theme-text">A practical first step</p>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">{career.nextSteps[0]}</p>
              </div>
              <button
                type="button"
                onClick={() => onAssessCareer(career.slug)}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-theme-teal hover:underline"
              >
                Assess against my profile <ArrowUpRight className="h-4 w-4" />
              </button>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-theme-border bg-white/85 p-6 text-sm text-stone-600">
          No career guides match this search. Try another term or category.
        </p>
      )}
    </section>
  )
}

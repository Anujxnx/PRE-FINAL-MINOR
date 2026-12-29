import React from 'react'
import { ArrowRight, BookOpen, CheckCircle2, Compass, GraduationCap, Lightbulb, Sparkles } from 'lucide-react'
import type { CareerProfileRecord } from '../../types/careerProfile'
import type { CareerRecommendation, CareerDimensionKey } from '../../types/careerInsights'
import { careerCatalog } from '../../lib/careerCatalog'
import { generateAlternativePathways } from '../../lib/careerInsights'

interface CareerInsightsPanelProps {
  profile: CareerProfileRecord
  recommendations: CareerRecommendation[]
  selectedCareerSlug: string
  onSelectCareer: (slug: string) => void
  onExplore: () => void
  onCounsel: () => void
}

const dimensions: Array<{ key: CareerDimensionKey; label: string }> = [
  { key: 'interestMatch', label: 'Interest match' },
  { key: 'skillReadiness', label: 'Skill readiness' },
  { key: 'affordability', label: 'Affordability' },
  { key: 'accessibility', label: 'Accessibility' },
  { key: 'opportunityInformation', label: 'Opportunity information' },
]

const savedSkills = (profile: CareerProfileRecord) => [
  ...(profile.skills_proficiencies?.technicalSkills ?? []),
  ...(profile.skills_proficiencies?.nonTechnicalSkills ?? []),
  ...(profile.skills_proficiencies?.communicationSkills ?? []),
  ...(profile.skills_proficiencies?.problemSolvingAbilities ?? []),
  ...(profile.skills_proficiencies?.practicalSkills ?? []),
]

export const CareerInsightsPanel: React.FC<CareerInsightsPanelProps> = ({
  profile,
  recommendations,
  selectedCareerSlug,
  onSelectCareer,
  onExplore,
  onCounsel,
}) => {
  const selected = recommendations.find(({ career }) => career.slug === selectedCareerSlug)
  const alternatives = selected
    ? generateAlternativePathways(recommendations, selected.career.slug).slice(0, 3)
    : []
  const skills = [...new Set(savedSkills(profile).filter((value) => value.trim()))]
  const topRecommendations = recommendations.slice(0, 4)
  const score = selected?.overallScore
  const scoreStyle = score === null || score === undefined
    ? undefined
    : { background: `conic-gradient(var(--theme-teal) ${score * 3.6}deg, var(--theme-soft-teal) 0deg)` }

  return (
    <div className="w-full space-y-6">
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm backdrop-blur-xl sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Profile completion</p>
              <p className="mt-2 text-2xl font-extrabold text-theme-text">Complete</p>
              <p className="mt-1 text-sm text-stone-600">Your saved profile informs these insights.</p>
            </div>
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
          </div>
        </div>
        <div className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm backdrop-blur-xl sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Skills overview</p>
              <p className="mt-2 text-2xl font-extrabold text-theme-text">{skills.length} listed</p>
              <p className="mt-1 truncate text-sm text-stone-600">
                {skills.length ? skills.slice(0, 3).join(', ') : 'Add skills to sharpen your matches.'}
              </p>
            </div>
            <GraduationCap className="h-6 w-6 shrink-0 text-theme-teal" />
          </div>
        </div>
        <button
          type="button"
          onClick={onCounsel}
          className="group flex items-start justify-between gap-3 rounded-2xl border border-theme-teal/30 bg-theme-soft-lemon p-5 text-left text-theme-text shadow-sm transition hover:bg-theme-soft-teal sm:p-6"
        >
          <span>
            <span className="block text-xs font-bold uppercase tracking-wider text-theme-text/80">Need to talk it through?</span>
            <span className="mt-2 block text-lg font-bold">Ask your AI career counsellor</span>
            <span className="mt-1 block text-sm text-stone-600">Get profile-aware guidance and practical next steps.</span>
          </span>
          <ArrowRight className="mt-1 h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
        </button>
      </section>

      <section className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm backdrop-blur-xl sm:p-7">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-theme-soft-teal/70 px-3 py-1 text-xs font-semibold text-theme-teal">
                <Compass className="h-3.5 w-3.5" />
                Career Reality Score
              </span>
              <span className="text-xs text-stone-500">Advisory assessment · not a prediction</span>
            </div>
            <h2 className="mt-3 text-xl font-extrabold text-theme-text">Explore how ready this pathway looks</h2>
            <label htmlFor="career-focus" className="mt-4 block text-sm font-semibold text-stone-700">
              Career you want to assess
            </label>
            <select
              id="career-focus"
              value={selectedCareerSlug}
              onChange={(event) => onSelectCareer(event.target.value)}
              className="mt-1.5 w-full max-w-xl rounded-xl border border-theme-border bg-white px-3 py-2.5 text-sm text-theme-text outline-none focus:border-theme-teal focus:ring-2 focus:ring-theme-teal/15"
            >
              {careerCatalog.map((career) => (
                <option key={career.slug} value={career.slug}>{career.title} · {career.category}</option>
              ))}
            </select>
            {selected && (
              <>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-stone-600">{selected.explanation}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {dimensions.map(({ key, label }) => {
                    const dimension = selected.dimensions[key]
                    return (
                      <article key={key} className="min-w-0 rounded-xl border border-theme-border bg-theme-soft-lemon/80 p-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-sm font-bold text-theme-text">{label}</h3>
                          <span className={`shrink-0 text-sm font-bold ${dimension.score === null ? 'text-stone-400' : 'text-theme-teal'}`}>
                            {dimension.score === null ? 'Not assessed' : `${dimension.score}/100`}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-stone-600">{dimension.explanation}</p>
                        <p className="mt-2 text-xs font-medium leading-relaxed text-theme-teal">{dimension.improvement}</p>
                      </article>
                    )
                  })}
                </div>
                <p className="mt-4 text-xs leading-relaxed text-stone-500">
                  Score coverage: {selected.scoreCoverage}% of configured dimensions. Missing dimensions are excluded rather than guessed.
                  Training affordability and live job-market data are not available in this guide.
                </p>
              </>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-4 rounded-2xl bg-theme-soft-teal p-4 sm:p-5 xl:w-64 xl:flex-col xl:text-center">
            <div
              className="grid h-24 w-24 shrink-0 place-items-center rounded-full p-2"
              style={scoreStyle}
              aria-label={score === null || score === undefined ? 'Career score is not yet available' : `Career score ${score} out of 100`}
            >
              <div className="grid h-full w-full place-items-center rounded-full bg-white text-theme-teal">
                <span className="text-center">
                  <strong className="block text-2xl font-extrabold">{score ?? '—'}</strong>
                  <span className="text-[10px] font-bold uppercase tracking-wide">out of 100</span>
                </span>
              </div>
            </div>
            <div>
              <p className="font-bold text-theme-text">{score === null || score === undefined ? 'More profile detail needed' : 'Career Reality Score'}</p>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                {score === null || score === undefined
                  ? 'At least two personalized dimensions need profile information before a combined score is shown.'
                  : `${selected?.scoreCoverage}% of scoring weight has supporting profile or guide data.`}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm backdrop-blur-xl sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-theme-teal">
              <Sparkles className="h-4 w-4" /> Matched to your saved profile
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-theme-text">Career recommendations</h2>
            <p className="mt-1 text-sm text-stone-600">Ranked by explainable interest, skill and education signals—not selected at random.</p>
          </div>
          <button type="button" onClick={onExplore} className="inline-flex items-center gap-1 text-sm font-bold text-theme-teal hover:underline">
            Explore all careers <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {topRecommendations.map((recommendation, index) => (
            <button
              key={recommendation.career.slug}
              type="button"
              aria-pressed={recommendation.career.slug === selectedCareerSlug}
              onClick={() => onSelectCareer(recommendation.career.slug)}
              className={`min-w-0 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                recommendation.career.slug === selectedCareerSlug
                  ? 'border-theme-teal/50 bg-theme-soft-teal'
                  : 'border-theme-border bg-white/90'
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-theme-soft-teal/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-theme-teal">
                  {index === 0 ? 'Top match' : `Match ${index + 1}`}
                </span>
                <span className="text-xs font-bold text-stone-600">{recommendation.overallScore === null ? 'Building score' : `${recommendation.overallScore}/100`}</span>
              </span>
              <span className="mt-3 block font-bold text-theme-text">{recommendation.career.title}</span>
              <span className="mt-1 block text-xs font-semibold text-stone-500">{recommendation.career.category}</span>
              <span className="mt-2 block text-xs leading-relaxed text-stone-600">{recommendation.explanation}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-theme-teal">
                View score <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm backdrop-blur-xl sm:p-7">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700"><Lightbulb className="h-5 w-5" /></div>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-extrabold text-theme-text">Alternative pathways</h2>
            <p className="mt-1 text-sm leading-relaxed text-stone-600">
              Related options that share profile interests or may have a different qualification or skill route.
              Affordability is not compared because reliable local training-cost data is unavailable.
            </p>
          </div>
        </div>
        {alternatives.length ? (
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {alternatives.map(({ career, alternativeReason }) => (
              <article key={career.slug} className="rounded-xl border border-theme-border bg-theme-soft-lemon/80 p-4">
                <h3 className="font-bold text-theme-text">{career.title}</h3>
                <p className="mt-1 text-xs text-stone-500">{career.learningDuration}</p>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{alternativeReason}</p>
                <p className="mt-3 text-xs font-semibold text-theme-teal">Entry roles: {career.opportunities.slice(0, 2).join(' · ')}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-xl bg-theme-soft-teal p-4 text-sm text-stone-600">
            Add interests and current skills to identify profile-related alternatives.
          </p>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <button type="button" onClick={onExplore} className="flex items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/85 p-5 text-left shadow-sm backdrop-blur-xl transition hover:border-theme-teal/30">
          <span className="flex items-center gap-3">
            <span className="rounded-xl bg-theme-teal/10 p-3 text-theme-teal"><BookOpen className="h-5 w-5" /></span>
            <span><span className="block font-bold text-theme-text">Explore career pathways</span><span className="mt-1 block text-sm text-stone-600">Browse qualifications, skills and routes.</span></span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-theme-teal" />
        </button>
        <button type="button" onClick={onCounsel} className="flex items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/85 p-5 text-left shadow-sm backdrop-blur-xl transition hover:border-theme-teal/30">
          <span className="flex items-center gap-3">
            <span className="rounded-xl bg-theme-teal/10 p-3 text-theme-teal"><Sparkles className="h-5 w-5" /></span>
            <span><span className="block font-bold text-theme-text">Talk through a decision</span><span className="mt-1 block text-sm text-stone-600">Ask the AI counsellor about your options.</span></span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-theme-teal" />
        </button>
      </section>
    </div>
  )
}

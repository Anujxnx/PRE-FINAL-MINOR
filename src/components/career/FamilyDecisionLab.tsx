import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertCircle, Check, Copy, HeartHandshake, LoaderCircle, LockKeyhole, Link2, UserRound, Users, Unlink } from 'lucide-react'
import { Button } from '../ui/Button'
import { loadCareerProfile } from '../../lib/careerProfiles'
import {
  cancelFamilyInvite,
  createFamilyInvite,
  loadFamilyDecisionResponses,
  loadFamilyInvites,
  loadFamilyLinks,
  redeemFamilyInvite,
  revokeFamilyLink,
  saveFamilyDecisionResponse,
  type FamilyDecisionInput,
} from '../../lib/phase4Services'
import { generateCareerRecommendations } from '../../lib/careerInsights'
import { getCareerProfileData, type CareerProfileRecord } from '../../types/careerProfile'
import type {
  CareerRecommendation,
  FamilyDecisionResponse,
  FamilyInvite,
  FamilyLink,
} from '../../types/careerInsights'

interface FamilyDecisionLabProps {
  userId: string
  ownProfile: CareerProfileRecord | null
}

type ComparisonItem = {
  label: string
  studentValue: string
  familyValue: string
}

const emptyResponse: FamilyDecisionInput = {
  preferred_career_direction: '',
  education_budget: '',
  preferred_study_location: '',
  financial_constraints: '',
  expectations: '',
  employment_considerations: '',
  additional_concerns: '',
}

const responseFields: Array<{ key: keyof FamilyDecisionInput; label: string; placeholder: string }> = [
  { key: 'preferred_career_direction', label: 'Career direction you support', placeholder: 'What career direction or fields do you feel suit the student?' },
  { key: 'education_budget', label: 'Education budget', placeholder: 'What level of education or training budget is realistic?' },
  { key: 'preferred_study_location', label: 'Preferred study location', placeholder: 'Where could the student study or train?' },
  { key: 'financial_constraints', label: 'Financial considerations', placeholder: 'Are there financial constraints the student should understand?' },
  { key: 'expectations', label: 'Family expectations', placeholder: 'What are your hopes or expectations for this decision?' },
  { key: 'employment_considerations', label: 'Employment considerations', placeholder: 'What timing, stability or work conditions matter?' },
  { key: 'additional_concerns', label: 'Other concerns', placeholder: 'Anything else the family would like to discuss?' },
]

const getText = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value.filter(Boolean).join(', ') : value?.trim() ?? ''

const normalizeComparison = (value: string) => value.toLocaleLowerCase().replace(/\s+/g, ' ').trim()

const compareValue = (studentValue: string, familyValue: string) => {
  if (!studentValue && !familyValue) return 'No information shared yet'
  if (!studentValue || !familyValue) return 'One perspective is still to be shared'
  if (normalizeComparison(studentValue) === normalizeComparison(familyValue)) {
    return 'The shared information appears aligned'
  }
  return 'Different information was shared; discuss the reasons together'
}

const recommendationSuggestions = (profile: CareerProfileRecord | null): CareerRecommendation[] =>
  profile?.onboarding_completed
    ? generateCareerRecommendations(getCareerProfileData(profile)).slice(0, 3)
    : []

export const FamilyDecisionLab: React.FC<FamilyDecisionLabProps> = ({ userId, ownProfile }) => {
  const [links, setLinks] = useState<FamilyLink[]>([])
  const [invites, setInvites] = useState<FamilyInvite[]>([])
  const [responses, setResponses] = useState<FamilyDecisionResponse[]>([])
  const [linkedProfiles, setLinkedProfiles] = useState<Record<string, CareerProfileRecord | null>>({})
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [familyForm, setFamilyForm] = useState<FamilyDecisionInput>(emptyResponse)
  const [inviteCode, setInviteCode] = useState('')
  const [redeemCode, setRedeemCode] = useState('')
  const [relationship, setRelationship] = useState('Parent')
  const [isLoading, setIsLoading] = useState(true)
  const [isWorking, setIsWorking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const refreshData = useCallback(async () => {
    const [nextLinks, nextInvites, nextResponses] = await Promise.all([
      loadFamilyLinks(),
      loadFamilyInvites(),
      loadFamilyDecisionResponses(),
    ])
    setLinks(nextLinks)
    setInvites(nextInvites)
    setResponses(nextResponses)
    setSelectedStudentId((current) =>
      nextLinks.some((link) => link.family_user_id === userId && link.student_id === current)
        ? current
        : nextLinks.find((link) => link.family_user_id === userId)?.student_id ?? '',
    )
  }, [userId])

  useEffect(() => {
    let isCurrent = true
    refreshData()
      .catch((loadError: unknown) => {
        if (isCurrent) setError(loadError instanceof Error ? loadError.message : 'Family decision data could not be loaded.')
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false)
      })
    return () => {
      isCurrent = false
    }
  }, [refreshData])

  const familyLinks = useMemo(
    () => links.filter((link) => link.family_user_id === userId),
    [links, userId],
  )
  const studentLinks = useMemo(
    () => links.filter((link) => link.student_id === userId),
    [links, userId],
  )

  useEffect(() => {
    let isCurrent = true
    const linkedStudentIds = familyLinks.map((link) => link.student_id)
    Promise.all(linkedStudentIds.map(async (studentId) => [studentId, await loadCareerProfile(studentId)] as const))
      .then((entries) => {
        if (isCurrent) setLinkedProfiles(Object.fromEntries(entries))
      })
      .catch((loadError: unknown) => {
        if (isCurrent) setError(loadError instanceof Error ? loadError.message : 'A linked student profile could not be loaded.')
      })
    return () => {
      isCurrent = false
    }
  }, [familyLinks])

  const selectedResponse = responses.find(
    (response) => response.student_id === selectedStudentId && response.family_user_id === userId,
  )

  useEffect(() => {
    if (!selectedStudentId) {
      setFamilyForm(emptyResponse)
      return
    }
    const response = responses.find(
      (item) => item.student_id === selectedStudentId && item.family_user_id === userId,
    )
    setFamilyForm(response ? {
      preferred_career_direction: response.preferred_career_direction,
      education_budget: response.education_budget,
      preferred_study_location: response.preferred_study_location,
      financial_constraints: response.financial_constraints,
      expectations: response.expectations,
      employment_considerations: response.employment_considerations,
      additional_concerns: response.additional_concerns,
    } : emptyResponse)
  }, [responses, selectedStudentId, userId])

  const handleCreateInvite = async () => {
    setIsWorking(true)
    setError(null)
    setNotice(null)
    try {
      const result = await createFamilyInvite()
      setInviteCode(result.code)
      await refreshData()
      setNotice(`Invitation created. Share the code before ${new Date(result.expiresAt).toLocaleString()}.`)
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'A family invitation could not be created.')
    } finally {
      setIsWorking(false)
    }
  }

  const handleRedeem = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsWorking(true)
    setError(null)
    setNotice(null)
    try {
      await redeemFamilyInvite(redeemCode, relationship)
      setRedeemCode('')
      await refreshData()
      setNotice('Family account connected. The linked student can now review your shared perspective.')
    } catch (redeemError) {
      setError(redeemError instanceof Error ? redeemError.message : 'The invitation could not be redeemed.')
    } finally {
      setIsWorking(false)
    }
  }

  const handleSaveResponse = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!selectedStudentId) return
    setIsWorking(true)
    setError(null)
    setNotice(null)
    try {
      await saveFamilyDecisionResponse(selectedStudentId, userId, familyForm)
      await refreshData()
      setNotice('Your family perspective has been saved and shared with the linked student.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'The family perspective could not be saved.')
    } finally {
      setIsWorking(false)
    }
  }

  const handleRevokeLink = async (linkId: string) => {
    setIsWorking(true)
    setError(null)
    setNotice(null)
    try {
      await revokeFamilyLink(linkId)
      await refreshData()
      setNotice('The family connection was removed. Shared family responses for that connection were deleted.')
    } catch (revokeError) {
      setError(revokeError instanceof Error ? revokeError.message : 'The family connection could not be removed.')
    } finally {
      setIsWorking(false)
    }
  }

  const handleCancelInvite = async (inviteId: string) => {
    setIsWorking(true)
    setError(null)
    try {
      await cancelFamilyInvite(inviteId)
      await refreshData()
      setNotice('The unused invitation was canceled.')
    } catch (cancelError) {
      setError(cancelError instanceof Error ? cancelError.message : 'The invitation could not be canceled.')
    } finally {
      setIsWorking(false)
    }
  }

  const handleCopyCode = async () => {
    if (!inviteCode) return
    try {
      await navigator.clipboard.writeText(inviteCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setError('Clipboard access is unavailable. Select the invitation code and copy it manually.')
    }
  }

  const familyResponseForLink = (link: FamilyLink) =>
    responses.find((response) =>
      response.student_id === link.student_id && response.family_user_id === link.family_user_id,
    )

  const comparisonFor = (profile: CareerProfileRecord, response: FamilyDecisionResponse): ComparisonItem[] => [
    {
      label: 'Career direction',
      studentValue: getText(profile.career_preferences?.careerFields) || getText(profile.goals_constraints?.longTermGoals),
      familyValue: response.preferred_career_direction,
    },
    {
      label: 'Study location',
      studentValue: profile.goals_constraints?.studyLocation ?? '',
      familyValue: response.preferred_study_location,
    },
    {
      label: 'Education budget',
      studentValue: profile.goals_constraints?.educationBudget ?? '',
      familyValue: response.education_budget,
    },
    {
      label: 'Financial considerations',
      studentValue: profile.family_perspectives?.financialConstraints ?? '',
      familyValue: response.financial_constraints,
    },
    {
      label: 'Family expectations',
      studentValue: profile.family_perspectives?.expectations ?? '',
      familyValue: response.expectations,
    },
    {
      label: 'Employment considerations',
      studentValue: profile.family_perspectives?.employmentConsiderations ?? '',
      familyValue: response.employment_considerations,
    },
    {
      label: 'Additional concerns',
      studentValue: profile.family_perspectives?.additionalConcerns ?? '',
      familyValue: response.additional_concerns,
    },
  ]

  const ownResponses = responses.filter((response) => response.student_id === userId)
  const ownProfileSuggestions = recommendationSuggestions(ownProfile)

  return (
    <section className="w-full space-y-5">
      <div className="teal-gradient rounded-2xl border border-theme-border/70 p-5 text-theme-text shadow-lg shadow-theme-text/10 sm:p-7">
        <div className="rounded-xl bg-white/75 p-4 sm:p-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-theme-text/90">
            <HeartHandshake className="h-4 w-4" /> Student + family
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-theme-text sm:text-3xl">Family Decision Lab</h1>
          <p className="mt-2 max-w-3xl rounded-lg bg-white/65 p-3 text-sm leading-relaxed text-theme-text">
            Compare perspectives, discuss practical constraints and identify next steps together.
            Family information is shared only after a student creates a one-time invitation and the family member redeems it with their own account.
          </p>
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 text-xs leading-relaxed text-emerald-900">
            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0" />
            Each connection can be revoked by the student. Removing it also deletes the linked family member’s submitted perspective.
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </p>
      )}
      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}

      {isLoading ? (
        <div className="flex min-h-40 items-center justify-center gap-2 rounded-2xl border border-white/80 bg-white/85 text-sm text-stone-500">
          <LoaderCircle className="h-4 w-4 animate-spin text-theme-teal" /> Loading authorized family connections...
        </div>
      ) : (
        <>
          <section className="grid gap-5 xl:grid-cols-2">
            <article className="rounded-2xl border border-theme-teal/35 bg-theme-soft-teal/60 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <div className="flex items-start gap-3">
                <span className="rounded-xl bg-theme-soft-teal p-2.5 text-theme-text"><Link2 className="h-5 w-5" /></span>
                <div>
                  <h2 className="font-bold text-theme-text">Invite a family member</h2>
                  <p className="mt-1 text-sm leading-relaxed text-stone-600">
                    The student shares a short-lived one-time code. The invited person signs in or creates their own account and redeems it here.
                  </p>
                </div>
              </div>
              {ownProfile?.onboarding_completed ? (
                <Button type="button" className="mt-4" size="sm" onClick={handleCreateInvite} disabled={isWorking}>
                  {isWorking ? 'Creating...' : 'Create secure invitation'}
                </Button>
              ) : (
                <p className="mt-4 rounded-xl bg-theme-soft-teal p-3 text-xs leading-relaxed text-stone-600">
                  Complete the student career profile before inviting a family account.
                </p>
              )}
              {inviteCode && (
                <div className="mt-4 rounded-xl border border-theme-border bg-theme-soft-teal p-3.5">
                  <label htmlFor="family-invite-code" className="text-xs font-bold uppercase tracking-wide text-stone-600">One-time invitation code</label>
                  <div className="mt-2 flex gap-2">
                    <input id="family-invite-code" readOnly value={inviteCode} className="min-w-0 flex-1 rounded-lg border border-theme-border bg-white px-2.5 py-2 font-mono text-xs text-stone-700" />
                    <Button type="button" variant="outline" size="sm" onClick={handleCopyCode} icon={copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}>
                      {copied ? 'Copied' : 'Copy'}
                    </Button>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-stone-500">This code is shown only once and expires after seven days. Share it privately with the intended family member.</p>
                </div>
              )}
              {invites.filter((invite) => !invite.redeemed_at && new Date(invite.expires_at) > new Date()).map((invite) => (
                <div key={invite.id} className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-theme-border px-3 py-2.5">
                  <span className="text-xs text-stone-600">Unused invitation · expires {new Date(invite.expires_at).toLocaleDateString()}</span>
                  <button type="button" disabled={isWorking} onClick={() => handleCancelInvite(invite.id)} className="text-xs font-semibold text-rose-700 hover:underline">Cancel</button>
                </div>
              ))}
            </article>

            <article className="rounded-2xl border border-theme-border bg-theme-soft-lemon/60 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <div className="flex items-start gap-3">
                <span className="rounded-xl bg-theme-soft-lemon p-2.5 text-theme-text"><Users className="h-5 w-5" /></span>
                <div>
                  <h2 className="font-bold text-theme-text">Join with an invitation</h2>
                  <p className="mt-1 text-sm leading-relaxed text-stone-600">
                    Sign in to the account that should be linked, then enter the private code provided by the student.
                  </p>
                </div>
              </div>
              <form onSubmit={handleRedeem} className="mt-4 space-y-3">
                <label className="block text-xs font-semibold text-stone-700" htmlFor="redeem-code">Invitation code</label>
                <input
                  id="redeem-code"
                  value={redeemCode}
                  onChange={(event) => setRedeemCode(event.target.value)}
                  autoComplete="off"
                  required
                  maxLength={48}
                  placeholder="Paste the code shared by the student"
                  className="w-full rounded-xl border border-theme-border bg-white px-3 py-2.5 text-sm outline-none focus:border-theme-teal focus:ring-2 focus:ring-theme-teal/15"
                />
                <label className="block text-xs font-semibold text-stone-700" htmlFor="family-relationship">Your relationship</label>
                <select id="family-relationship" value={relationship} onChange={(event) => setRelationship(event.target.value)} className="w-full rounded-xl border border-theme-border bg-white px-3 py-2.5 text-sm outline-none focus:border-theme-teal">
                  {['Parent', 'Guardian', 'Sibling', 'Other'].map((item) => <option key={item}>{item}</option>)}
                </select>
                <Button type="submit" size="sm" disabled={isWorking || !redeemCode.trim()}>
                  {isWorking ? 'Connecting...' : 'Connect family account'}
                </Button>
              </form>
            </article>
          </section>

          <section className="grid gap-5 xl:grid-cols-2">
            <article className="rounded-2xl border border-theme-teal/35 bg-theme-soft-teal/60 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-theme-soft-teal p-2.5 text-theme-text"><UserRound className="h-5 w-5" /></span>
                <div>
                  <h2 className="font-bold text-theme-text">Student perspective</h2>
                  <p className="text-xs text-stone-500">Only your own profile and linked family responses appear here.</p>
                </div>
              </div>
              {ownProfile?.onboarding_completed ? (
                <>
                  <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                    <ComparisonFact label="Preferred career fields" value={getText(ownProfile.career_preferences?.careerFields) || 'Not shared yet'} />
                    <ComparisonFact label="Long-term goal" value={getText(ownProfile.goals_constraints?.longTermGoals) || 'Not shared yet'} />
                    <ComparisonFact label="Learning goals" value={getText(ownProfile.goals_constraints?.shortTermGoals) || 'Not shared yet'} />
                    <ComparisonFact label="Study location" value={getText(ownProfile.goals_constraints?.studyLocation) || 'Not shared yet'} />
                  </dl>
                  <h3 className="mt-5 text-sm font-bold text-theme-text">Connected family accounts</h3>
                  {studentLinks.length ? (
                    <ul className="mt-2 space-y-2">
                      {studentLinks.map((link) => {
                        const response = familyResponseForLink(link)
                        return (
                          <li key={link.id} className="rounded-xl border border-theme-border p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="text-sm font-semibold text-theme-text">{link.relationship} · connected</p>
                                <p className="text-xs text-stone-500">{response ? 'Family perspective submitted' : 'Waiting for their perspective'}</p>
                              </div>
                              <Button type="button" variant="outline" size="sm" disabled={isWorking} onClick={() => handleRevokeLink(link.id)} icon={<Unlink className="h-3.5 w-3.5" />}>Revoke access</Button>
                            </div>
                            {response && (
                              <div className="mt-3 space-y-3">
                                <h4 className="text-xs font-bold uppercase tracking-wide text-theme-teal">Perspective comparison</h4>
                                {comparisonFor(ownProfile, response).map((item) => (
                                  <ComparisonRow key={item.label} item={item} />
                                ))}
                              </div>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <p className="mt-2 rounded-xl bg-theme-soft-teal p-3 text-sm text-stone-600">No family account is linked yet.</p>
                  )}
                  {ownProfileSuggestions.length > 0 && (
                    <div className="mt-4 rounded-xl bg-theme-soft-teal p-3.5">
                      <h3 className="text-xs font-bold uppercase tracking-wide text-stone-700">Options to discuss</h3>
                      <ul className="mt-2 space-y-1.5 text-sm text-stone-700">
                        {ownProfileSuggestions.map(({ career, explanation }) => <li key={career.slug}><strong>{career.title}:</strong> {explanation}</li>)}
                      </ul>
                      <p className="mt-2 text-[11px] text-stone-500">Profile-based guide suggestions; not an AI decision or a promise of employment.</p>
                    </div>
                  )}
                </>
              ) : (
                <p className="mt-4 rounded-xl bg-theme-soft-teal p-3 text-sm text-stone-600">
                  Complete your career profile to invite family and compare perspectives. If you are here as a family member, use “Join with an invitation” above.
                </p>
              )}
            </article>

            <article className="rounded-2xl border border-theme-teal/35 bg-theme-soft-lemon/60 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-theme-teal/20 p-2.5 text-theme-text"><HeartHandshake className="h-5 w-5" /></span>
                <div>
                  <h2 className="font-bold text-theme-text">Family perspective</h2>
                  <p className="text-xs text-stone-500">Submit your own view for a student account linked to you.</p>
                </div>
              </div>
              {familyLinks.length ? (
                <>
                  <label htmlFor="linked-student" className="mt-4 block text-xs font-semibold text-stone-700">Student account</label>
                  <select
                    id="linked-student"
                    value={selectedStudentId}
                    onChange={(event) => setSelectedStudentId(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-theme-border bg-white px-3 py-2.5 text-sm outline-none focus:border-theme-teal"
                  >
                    {familyLinks.map((link) => {
                      const name = linkedProfiles[link.student_id]?.basic_information?.fullName
                      return <option key={link.id} value={link.student_id}>{name || 'Linked student'} · {link.relationship}</option>
                    })}
                  </select>
                  {linkedProfiles[selectedStudentId]?.onboarding_completed && (
                    <div className="mt-3 rounded-xl border border-theme-teal/25 bg-theme-soft-lemon/80 p-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-stone-600">Student’s shared career interests</p>
                      <p className="mt-1 text-sm text-theme-text">
                        {getText(linkedProfiles[selectedStudentId]?.career_preferences?.careerFields) || 'No career fields listed'}
                      </p>
                      <p className="mt-1 text-xs text-stone-500">Preferred study location: {getText(linkedProfiles[selectedStudentId]?.goals_constraints?.studyLocation) || 'Not shared'}</p>
                    </div>
                  )}
                  {selectedResponse && <p className="mt-3 text-xs font-medium text-emerald-700">Your current response is saved. You can update it below.</p>}
                  <form onSubmit={handleSaveResponse} className="mt-4 space-y-3">
                    {responseFields.map(({ key, label, placeholder }) => (
                      <label key={key} className="block">
                        <span className="text-xs font-semibold text-stone-700">{label}</span>
                        <textarea
                          value={familyForm[key]}
                          onChange={(event) => setFamilyForm((current) => ({ ...current, [key]: event.target.value }))}
                          maxLength={1000}
                          rows={2}
                          placeholder={placeholder}
                          className="mt-1 w-full resize-y rounded-xl border border-theme-border bg-white px-3 py-2.5 text-sm outline-none focus:border-theme-teal focus:ring-2 focus:ring-theme-teal/15"
                        />
                      </label>
                    ))}
                    <Button type="submit" size="sm" disabled={isWorking || !selectedStudentId}>
                      {isWorking ? 'Saving...' : 'Save my family perspective'}
                    </Button>
                  </form>
                </>
              ) : (
                <p className="mt-4 rounded-xl bg-theme-soft-teal p-3 text-sm text-stone-600">
                  No student has linked this account yet. Ask the student to create an invitation and share its code privately.
                </p>
              )}
              {ownResponses.length > 0 && !familyLinks.length && (
                <p className="mt-3 text-xs text-stone-500">Your submitted perspectives remain private to the linked students while the connection is active.</p>
              )}
            </article>
          </section>
        </>
      )}
    </section>
  )
}

const ComparisonFact: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="min-w-0 rounded-xl bg-theme-soft-teal/80 p-3">
    <dt className="text-[10px] font-bold uppercase tracking-wide text-stone-500">{label}</dt>
    <dd className="mt-1 break-words text-sm text-theme-text">{value}</dd>
  </div>
)

const ComparisonRow: React.FC<{ item: ComparisonItem }> = ({ item }) => {
  const result = compareValue(item.studentValue, item.familyValue)
  const aligned = result.startsWith('The shared information')
  return (
    <div className="grid gap-2 rounded-lg border border-theme-border bg-white/80 p-3">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wide text-stone-500">{item.label}</p>
        <p className="mt-2 rounded-md bg-theme-soft-teal px-2.5 py-2 text-xs text-theme-text"><strong>Student:</strong> {item.studentValue || 'Not shared'}</p>
        <p className="mt-1 rounded-md bg-theme-soft-lemon px-2.5 py-2 text-xs text-theme-text"><strong>Family:</strong> {item.familyValue || 'Not shared'}</p>
      </div>
      <p className={`text-xs font-semibold ${aligned ? 'text-emerald-700' : 'text-amber-800'}`}>{result}</p>
    </div>
  )
}

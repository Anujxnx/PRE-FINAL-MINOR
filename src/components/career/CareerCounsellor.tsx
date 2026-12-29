import React, { useEffect, useRef, useState } from 'react'
import { Bot, LoaderCircle, MessageCircle, Send, UserRound } from 'lucide-react'
import { Button } from '../ui/Button'
import {
  askCareerCounsellor,
  loadCounsellingHistory,
  type CounsellingMessage,
} from '../../lib/phase4Services'

export const CareerCounsellor: React.FC = () => {
  const [messages, setMessages] = useState<CounsellingMessage[]>([])
  const [question, setQuestion] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messageEnd = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let isCurrent = true
    loadCounsellingHistory()
      .then((history) => {
        if (isCurrent) setMessages(history)
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setError(loadError instanceof Error ? loadError.message : 'Counselling history could not be loaded.')
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false)
      })

    return () => {
      isCurrent = false
    }
  }, [])

  useEffect(() => {
    messageEnd.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages, isSending])

  const handleAsk = async (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = question.trim()
    if (!trimmed || isSending) return

    const temporaryId = `pending-${Date.now()}`
    const optimisticMessage: CounsellingMessage = {
      id: temporaryId,
      role: 'user',
      content: trimmed,
      created_at: new Date().toISOString(),
    }
    setMessages((current) => [...current, optimisticMessage])
    setQuestion('')
    setIsSending(true)
    setError(null)

    try {
      const answer = await askCareerCounsellor(trimmed)
      setMessages((current) => [
        ...current.filter((message) => message.id !== temporaryId),
        optimisticMessage,
        {
          id: `reply-${Date.now()}`,
          role: 'assistant',
          content: answer,
          created_at: new Date().toISOString(),
        },
      ])
    } catch (sendError) {
      setMessages((current) => current.filter((message) => message.id !== temporaryId))
      setQuestion(trimmed)
      setError(sendError instanceof Error ? sendError.message : 'The counsellor could not answer. Please try again.')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <section className="w-full space-y-5">
      <div className="teal-gradient rounded-2xl border border-theme-border/70 p-5 text-theme-text shadow-lg shadow-theme-text/10 sm:p-7">
        <div className="rounded-xl bg-white/75 p-4 sm:p-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-theme-text/90">
            <MessageCircle className="h-4 w-4" /> AI career counsellor
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-theme-text sm:text-3xl">Talk through your next step</h1>
          <p className="mt-2 max-w-3xl rounded-lg bg-white/65 p-3 text-sm leading-relaxed text-theme-text">
            Ask about career choices, qualifications, learning plans or family conversations. Guidance is advisory;
            verify current admission, licensing, cost and employment details with local sources.
          </p>
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs leading-relaxed text-amber-950">
            When you send a question, relevant profile details (education, interests, skills, goals, budget and family perspectives)
            and your message are sent to the configured AI provider to generate a reply. Your name, email, institution and account ID
            are not included in that context. Avoid adding personal identifiers to your messages.
          </div>
        </div>
      </div>

      <div className="flex min-h-[26rem] flex-col rounded-2xl border border-white/80 bg-white/85 shadow-sm backdrop-blur-xl">
        <div className="flex items-center gap-3 border-b border-theme-border px-5 py-4">
          <span className="rounded-xl bg-theme-teal/10 p-2.5 text-theme-teal"><Bot className="h-5 w-5" /></span>
          <div>
            <h2 className="font-bold text-theme-text">Advisora counsellor</h2>
            <p className="text-xs text-stone-500">Your conversation is private to your account.</p>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6" aria-live="polite" aria-label="Counselling conversation">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-stone-500">
              <LoaderCircle className="h-4 w-4 animate-spin text-theme-teal" /> Loading your private conversation...
            </div>
          ) : messages.length === 0 ? (
            <div className="mx-auto flex max-w-lg flex-col items-center py-10 text-center">
              <span className="rounded-2xl bg-theme-soft-teal p-4 text-theme-teal"><MessageCircle className="h-7 w-7" /></span>
              <h3 className="mt-4 font-bold text-theme-text">Start with what you are weighing up</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                For example: “Which skills should I explore first for a career that combines design and technology?”
              </p>
            </div>
          ) : (
            messages.map((message) => {
              const isStudent = message.role === 'user'
              return (
                <article key={message.id} className={`flex items-start gap-3 ${isStudent ? 'flex-row-reverse' : ''}`}>
                  <span className={`mt-0.5 rounded-full p-2 ${isStudent ? 'bg-theme-teal/20 text-theme-text' : 'bg-theme-soft-lemon text-theme-text'}`}>
                    {isStudent ? <UserRound className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </span>
                  <div className={`max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[78%] ${isStudent ? 'border border-theme-teal/40 bg-theme-soft-teal text-theme-text' : 'border border-theme-teal/35 bg-theme-soft-lemon text-theme-text'}`}>
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.content}</p>
                    <time className={`mt-2 block text-[10px] ${isStudent ? 'text-theme-text/80' : 'text-stone-500'}`}>
                      {new Date(message.created_at).toLocaleString()}
                    </time>
                  </div>
                </article>
              )
            })
          )}
          {isSending && (
            <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
              <LoaderCircle className="h-4 w-4 animate-spin text-theme-teal" /> Considering your profile and question...
            </div>
          )}
          <div ref={messageEnd} />
        </div>

        {error && <p role="alert" className="mx-4 mb-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 sm:mx-6">{error}</p>}

        <form onSubmit={handleAsk} className="border-t border-theme-border p-4 sm:p-5">
          <label htmlFor="career-question" className="sr-only">Ask a career question</label>
          <div className="flex items-end gap-2">
            <textarea
              id="career-question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              maxLength={2000}
              rows={2}
              placeholder="Ask a question about your career decision..."
              className="min-h-12 min-w-0 flex-1 resize-y rounded-xl border border-theme-border bg-white px-3.5 py-3 text-sm outline-none focus:border-theme-teal focus:ring-2 focus:ring-theme-teal/15"
              disabled={isSending || isLoading}
            />
            <Button
              type="submit"
              size="md"
              disabled={isSending || isLoading || !question.trim()}
              icon={isSending
                ? <LoaderCircle className="h-4 w-4 animate-spin" />
                : <Send className="h-4 w-4" />}
              className="shrink-0"
            >
              <span className="hidden sm:inline">{isSending ? 'Thinking' : 'Ask'}</span>
              <span className="sm:hidden sr-only">{isSending ? 'Thinking' : 'Ask'}</span>
            </Button>
          </div>
          <p className="mt-2 text-right text-[10px] text-stone-400">{question.length}/2000</p>
        </form>
      </div>
    </section>
  )
}

import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Compass, ArrowLeft, ShieldCheck, AlertCircle } from 'lucide-react'
import { Button } from '../ui/Button'
import { LegalModal } from '../landing/LegalModal'
import { useAuth } from '../../context/AuthContext'
import studentSilhouette from '../../assets/student-silhouette.png'

interface AuthLayoutProps {
  children: React.ReactNode
  title: string
  subtitle: string
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  subtitle,
}) => {
  const navigate = useNavigate()
  const { isConfigured } = useAuth()
  const [modalState, setModalState] = useState<{ isOpen: boolean; type: 'privacy' | 'terms' }>({
    isOpen: false,
    type: 'privacy',
  })

  return (
    <div className="theme-teal min-h-screen w-full bg-theme-background lg:grid lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)]">
      <aside className="teal-gradient relative isolate h-48 overflow-hidden sm:h-60 lg:sticky lg:top-0 lg:h-screen lg:min-h-[720px]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_12%,rgba(19,80,88,0.12),transparent_54%)]" />
        <div className="relative z-10 mx-6 mt-8 hidden max-w-xl rounded-2xl bg-white/75 px-6 py-7 shadow-lg backdrop-blur-sm lg:block xl:mx-14 xl:mt-14 xl:px-8 xl:py-9">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-theme-text backdrop-blur">
            <Compass className="h-4 w-4" />
            Career exploration, centered on you
          </span>
          <h1 className="mt-7 max-w-lg text-4xl font-extrabold leading-tight tracking-tight text-theme-text xl:text-5xl">
            Your story can shape your future.
          </h1>
          <p className="mt-4 max-w-md rounded-xl bg-white/70 p-3 text-base leading-relaxed text-theme-text">
            A thoughtful space for students and families to explore strengths, possibilities, and the next step with confidence.
          </p>
        </div>
        <img
          src={studentSilhouette}
          alt="Colorful overlapping human silhouettes, representing different student perspectives"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 mx-auto h-full w-full object-contain object-bottom opacity-90 mix-blend-multiply lg:h-[58%]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-theme-teal/20 lg:to-theme-teal/10" />
      </aside>

      <section className="flex min-h-screen min-w-0 flex-col bg-theme-background px-4 py-5 sm:px-6 sm:py-7 lg:px-8 xl:px-12">
        <header className="flex w-full items-center justify-between gap-3">
          <Link to="/" className="group inline-flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-theme-teal text-theme-text shadow-sm shadow-theme-teal/25 transition-transform group-hover:scale-105">
              <Compass className="h-5 w-5 stroke-[2.2]" />
            </div>
            <span className="text-lg font-bold text-theme-text transition-colors group-hover:text-theme-text">
              Advisora
            </span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/')}
            icon={<ArrowLeft className="h-4 w-4" />}
            className="shrink-0 text-stone-700 hover:text-theme-text"
          >
            Back to Home
          </Button>
        </header>

        <main className="flex w-full flex-1 items-center justify-center py-7 sm:py-9 lg:py-10">
          <div className="w-full max-w-lg">
            {!isConfigured && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50/90 p-4 text-xs text-amber-900 shadow-sm backdrop-blur">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div className="space-y-1">
                  <p className="font-bold">Supabase Configuration Required</p>
                  <p className="leading-relaxed text-amber-800">
                    Add your Supabase project credentials to <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-amber-950">.env.local</code>:
                  </p>
                  <p className="mt-1 rounded bg-amber-100/70 p-1.5 font-mono text-[11px] text-amber-950">
                    VITE_SUPABASE_URL=https://xyz.supabase.co<br />
                    VITE_SUPABASE_ANON_KEY=ey...
                  </p>
                </div>
              </div>
            )}

            <div className="rounded-3xl border border-white/90 bg-white/90 p-6 shadow-xl shadow-theme-teal/[0.12] backdrop-blur-xl sm:p-8">
              <div className="mb-6 text-center">
                <h2 className="text-2xl font-extrabold tracking-tight text-theme-text">
                  {title}
                </h2>
                <p className="mt-1.5 text-sm text-stone-500">{subtitle}</p>
              </div>
              {children}
            </div>
          </div>
        </main>

        <footer className="w-full space-y-2 text-center text-xs text-stone-500">
          <div className="flex items-center justify-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-theme-teal" />
            <span>Secured with Supabase Authentication & PostgreSQL RLS</span>
          </div>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => setModalState({ isOpen: true, type: 'privacy' })}
              className="cursor-pointer underline hover:text-theme-text"
            >
              Privacy Policy
            </button>
            <span>•</span>
            <button
              onClick={() => setModalState({ isOpen: true, type: 'terms' })}
              className="cursor-pointer underline hover:text-theme-text"
            >
              Terms of Service
            </button>
          </div>
        </footer>
      </section>

      <LegalModal
        isOpen={modalState.isOpen}
        onClose={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
        type={modalState.type}
      />
    </div>
  )
}

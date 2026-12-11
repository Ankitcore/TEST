import { useState, type FormEvent } from 'react'
import { ArrowRight, Monitor, CheckCircle2 } from 'lucide-react'
import { useAccount } from '../context/useAccount'
import { ApiError, apiRequest } from '../lib/api'

interface CtaSectionProps {
  onOpenStart: () => void
}

export function CtaSection({ onOpenStart }: CtaSectionProps) {
  const { navigate, user } = useAccount()
  const [idea, setIdea] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    try {
      await apiRequest('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: trimmed, idea: idea.trim() }),
      })
      setSubmitted(true)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to save subscription.'
      )
    }
  }

  return (
    <section id="cta" className="relative overflow-hidden bg-white py-20 sm:py-28">
      <div className="wb-floor" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[640px] px-4 sm:px-6">
        <div className="rounded-[24px] border border-wb-line bg-white p-7 sm:p-12 text-center shadow-[0_24px_60px_-20px_rgba(20,26,23,0.14)]">
          <p className="font-key text-[11.5px] font-medium tracking-[0.16em] text-wb-ink-3 uppercase">
            START BUILDING
          </p>

          <h2
            className="mt-3 font-brand font-bold text-wb-ink"
            style={{
              fontSize: 'clamp(34px, 5vw, 58px)',
              lineHeight: 1.02,
              letterSpacing: '-0.045em',
            }}
          >
            Ready to build
            <br />
            something
            <br />
            weird?
          </h2>

          <p className="mx-auto mt-4 max-w-[420px] text-[15.5px] leading-[1.6] text-wb-ink-2">
            Jump into the workshop now, or drop your email to get every update.
            Free, no login.
          </p>

          <button
            type="button"
            onClick={onOpenStart}
            className="wb-btn wb-btn-primary mt-7 h-14 px-8 text-[16.5px]"
          >
            <span>Try Constructa free</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-4 text-[12.5px] text-wb-ink-3">
            Free · Sign up in seconds · Save your robots
          </p>

          <p className="mt-1.5 inline-flex items-center justify-center gap-1.5 text-[12.5px] text-wb-ink-3">
            <Monitor className="h-3.5 w-3.5 shrink-0" />
            <span>
              Open the workshop on a desktop or laptop. Constructa needs a big
              screen.
            </span>
          </p>

          <div className="my-7 flex items-center gap-3">
            <span className="h-px flex-1 bg-wb-line" />
            <span className="font-key text-[11px] tracking-[0.14em] text-wb-ink-3 uppercase">
              OR GET UPDATES
            </span>
            <span className="h-px flex-1 bg-wb-line" />
          </div>

          {submitted ? (
            <div className="rounded-2xl border border-[#B7E4C7] bg-[#E8F7EE] p-4 text-left">
              <div className="flex items-center gap-2 text-[14px] font-bold text-[#1F8F55]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Subscribed {email} to Constructa updates</span>
              </div>
              <p className="mt-1 text-[13px] text-wb-ink-2">
                {idea.trim() ? `Robot idea "${idea.trim()}" saved. ` : ''}
                Ready to build? Open your{' '}
                <button
                  type="button"
                  onClick={() => navigate(user ? '/dashboard' : '/signup')}
                  className="font-semibold text-wb-orange underline cursor-pointer"
                >
                  {user ? 'Dashboard & Workshop' : 'Constructa Account'}
                </button>
                .
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false)
                  setEmail('')
                  setIdea('')
                }}
                className="mt-2.5 text-[12.5px] font-semibold text-wb-ink underline cursor-pointer"
              >
                Reset form
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <label
                htmlFor="robot-idea"
                className="block text-[13.5px] font-bold text-wb-ink"
              >
                What robot would you build?
              </label>
              <input
                id="robot-idea"
                type="text"
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="A six-legged crawler that climbs stairs…"
                className="mt-2.5 w-full rounded-[14px] border border-wb-line bg-white px-4 py-3 text-[14.5px] text-wb-ink placeholder:text-wb-ink-3/70 focus:border-wb-orange focus:outline-none"
              />

              <div className="mt-3 flex flex-col sm:flex-row gap-2.5">
                <input
                  type="email"
                  required
                  aria-label="Email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="your@email.com"
                  className="flex-1 rounded-[14px] border border-wb-line bg-white px-4 py-3 text-[14.5px] text-wb-ink placeholder:text-wb-ink-3/70 focus:border-wb-orange focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-[14px] bg-wb-ink px-6 py-3 text-[14.5px] font-bold text-white hover:bg-[#232d28] transition-colors cursor-pointer"
                >
                  Keep me posted
                </button>
              </div>

              {error && (
                <p className="mt-2 text-left text-[12.5px] font-medium text-[#D13B41]">
                  {error}
                </p>
              )}

              <p className="mt-3 text-[12px] text-wb-ink-3">
                New features, releases and tips go straight to this email. No
                spam.
              </p>
            </form>
          )}

          <a
            href="https://discord.gg/QzEJ4Vrgn"
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-[14px] font-semibold text-wb-ink hover:text-wb-orange transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 fill-[#5865F2]"
              aria-hidden="true"
            >
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028Z" />
            </svg>
            <span>Join the Discord community</span>
          </a>
        </div>
      </div>
    </section>
  )
}

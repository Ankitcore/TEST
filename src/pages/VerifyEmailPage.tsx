import { useEffect, useState } from 'react'
import { Mail, CheckCircle2, AlertCircle, RefreshCw, ArrowLeft, Loader2 } from 'lucide-react'
import { useAccount } from '../context/useAccount'
import {
  ApiError,
  apiRequest,
  type DevMailMessage,
  type UserPreferences,
  type UserProfile,
} from '../lib/api'

export function VerifyEmailPage() {
  const { navigate, setAuthState } = useAccount()
  const params = new URLSearchParams(window.location.search)
  const token = params.get('token')
  const emailParam = params.get('email') || ''

  const [status, setStatus] = useState<'idle' | 'verifying' | 'verified' | 'error'>(
    token ? 'verifying' : 'idle'
  )
  const [message, setMessage] = useState('')
  const [devMessages, setDevMessages] = useState<DevMailMessage[]>([])
  const [resending, setResending] = useState(false)

  useEffect(() => {
    if (!token) return
    let active = true
    apiRequest<{
      ok: boolean
      user: UserProfile
      preferences: UserPreferences
    }>('/api/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    })
      .then((res) => {
        if (!active) return
        setStatus('verified')
        setAuthState(res.user, res.preferences)
      })
      .catch((err) => {
        if (!active) return
        setStatus('error')
        setMessage(
          err instanceof ApiError
            ? err.message
            : 'Verification link is invalid or expired.'
        )
      })
    return () => {
      active = false
    }
  }, [token, setAuthState])

  const loadDevMailbox = async (targetEmail: string) => {
    if (!targetEmail) return
    const res = await apiRequest<{ messages: DevMailMessage[] }>(
      `/api/dev-mail?email=${encodeURIComponent(targetEmail)}`
    ).catch(() => ({ messages: [] }))
    setDevMessages(res.messages)
  }

  useEffect(() => {
    if (!token && emailParam) {
      loadDevMailbox(emailParam)
    }
  }, [token, emailParam])

  const handleResend = async () => {
    if (!emailParam) return
    setResending(true)
    try {
      await apiRequest('/api/auth/resend-verification', {
        method: 'POST',
        body: JSON.stringify({ email: emailParam }),
      })
      await loadDevMailbox(emailParam)
      setMessage('A fresh verification link was queued.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="halftone min-h-screen flex flex-col items-center justify-center px-4 py-12 relative">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="absolute left-4 top-4 sm:left-8 sm:top-8 inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-white px-3.5 py-2 text-[13.5px] font-medium text-wb-ink-2 shadow-xs hover:text-wb-ink cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Constructa</span>
      </button>

      <div className="w-full max-w-[480px] rounded-[24px] border-[3px] border-wb-ink bg-white p-8 shadow-[6px_6px_0_#141a17]">
        {status === 'verifying' && (
          <div className="text-center py-6">
            <Loader2 className="h-10 w-10 animate-spin text-wb-orange mx-auto" />
            <h1 className="mt-4 font-brand text-[24px] font-bold">
              Verifying your email…
            </h1>
          </div>
        )}

        {status === 'verified' && (
          <div className="text-center">
            <CheckCircle2 className="h-12 w-12 text-wb-axis mx-auto" />
            <h1 className="mt-4 font-brand text-[26px] font-bold text-wb-ink">
              Email verified!
            </h1>
            <p className="mt-2 text-[15px] text-wb-ink-2">
              Your Constructa account is active and signed in.
            </p>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="comic-btn mt-6 w-full bg-wb-orange py-3.5 text-[15.5px] font-bold text-white cursor-pointer"
            >
              Go to my Dashboard
            </button>
          </div>
        )}

        {status === 'error' && (
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-[#E5484D] mx-auto" />
            <h1 className="mt-4 font-brand text-[24px] font-bold text-wb-ink">
              Verification failed
            </h1>
            <p className="mt-2 text-[14.5px] text-[#B91C1C]">{message}</p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="comic-btn mt-6 w-full bg-wb-ink py-3 text-[15px] font-bold text-white cursor-pointer"
            >
              Back to Sign In
            </button>
          </div>
        )}

        {status === 'idle' && (
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0E9] text-wb-orange">
              <Mail className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-brand text-[26px] font-bold text-wb-ink">
              Verify your email
            </h1>
            <p className="mt-2 text-[15px] leading-[1.6] text-wb-ink-2">
              We sent a verification link to{' '}
              <span className="font-semibold text-wb-ink">
                {emailParam || 'your email'}
              </span>
              . Click the link to activate your account before signing in.
            </p>

            {message && (
              <p className="mt-3 rounded-xl bg-[#E8F7EE] px-3.5 py-2 text-[13px] font-medium text-[#1F8F55]">
                {message}
              </p>
            )}

            <button
              type="button"
              disabled={resending}
              onClick={handleResend}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-wb-line bg-wb-bench px-4 py-2 text-[13.5px] font-semibold text-wb-ink hover:bg-wb-line/60 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
              <span>Resend verification email</span>
            </button>

            {devMessages.length > 0 && (
              <div className="mt-6 rounded-2xl border border-wb-line bg-wb-bench p-4">
                <p className="font-key text-[11px] font-bold uppercase tracking-wider text-wb-ink-3">
                  Local Dev Outbox ({emailParam})
                </p>
                <div className="mt-2.5 space-y-2">
                  {devMessages.slice(0, 2).map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-wb-line bg-white p-3 text-[13px]"
                    >
                      <div className="font-bold text-wb-ink">{m.subject}</div>
                      <button
                        type="button"
                        onClick={() => {
                          const url = new URL(m.action_url)
                          navigate('/verify-email', { search: url.search })
                        }}
                        className="mt-2 inline-flex items-center rounded-lg bg-wb-orange px-3 py-1.5 text-[12.5px] font-bold text-white hover:bg-[#ff7a49] cursor-pointer"
                      >
                        Verify Email Token →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

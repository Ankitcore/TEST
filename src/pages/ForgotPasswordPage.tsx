import { useState, type FormEvent } from 'react'
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react'
import { useAccount } from '../context/useAccount'
import { ApiError, apiRequest, type DevMailMessage } from '../lib/api'

interface ForgotPasswordPageProps {
  mode: 'forgot' | 'reset'
}

export function ForgotPasswordPage({ mode }: ForgotPasswordPageProps) {
  const { navigate } = useAccount()
  const params = new URLSearchParams(window.location.search)
  const token = params.get('token') || ''

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [resetDone, setResetDone] = useState(false)
  const [devMessages, setDevMessages] = useState<DevMailMessage[]>([])

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    setLoading(true)
    try {
      await apiRequest('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      })
      setSent(true)
      const outbox = await apiRequest<{ messages: DevMailMessage[] }>(
        `/api/dev-mail?email=${encodeURIComponent(email.trim().toLowerCase())}`
      ).catch(() => ({ messages: [] }))
      setDevMessages(
        outbox.messages.filter((m) => m.kind === 'password_reset')
      )
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Request failed.')
    } finally {
      setLoading(false)
    }
  }

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!token) {
      setError('Reset token is missing or invalid.')
      return
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters with letters and numbers.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          token,
          password,
          confirmPassword: confirm,
        }),
      })
      setResetDone(true)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not reset password. Token may be expired.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="halftone min-h-screen flex flex-col items-center justify-center px-4 py-12 relative">
      <button
        type="button"
        onClick={() => navigate('/login')}
        className="absolute left-4 top-4 sm:left-8 sm:top-8 inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-white px-3.5 py-2 text-[13.5px] font-medium text-wb-ink-2 shadow-xs hover:text-wb-ink cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Sign In</span>
      </button>

      <div className="w-full max-w-[460px] rounded-[24px] border-[3px] border-wb-ink bg-white p-7 sm:p-9 shadow-[6px_6px_0_#141a17]">
        <div className="-mt-11 mb-5">
          <span className="comic-tag">ACCOUNT RECOVERY</span>
        </div>

        {mode === 'forgot' ? (
          <>
            <h1 className="font-brand text-[26px] font-bold text-wb-ink">
              Forgot password?
            </h1>
            <p className="mt-2 text-[15px] text-wb-ink-2">
              Enter your email address and we&apos;ll send a secure reset link.
            </p>

            {sent ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-[#B7E4C7] bg-[#E8F7EE] p-4 text-[14px] text-[#1F8F55]">
                  If an account matches <strong>{email}</strong>, a password
                  reset link has been queued (valid for 30 minutes).
                </div>

                {devMessages.length > 0 && (
                  <div className="rounded-2xl border border-wb-line bg-wb-bench p-4">
                    <p className="font-key text-[11px] font-bold uppercase tracking-wider text-wb-ink-3">
                      Local Dev Outbox
                    </p>
                    {devMessages.slice(0, 1).map((m) => (
                      <div key={m.id} className="mt-2">
                        <button
                          type="button"
                          onClick={() => {
                            const url = new URL(m.action_url)
                            navigate('/reset-password', { search: url.search })
                          }}
                          className="rounded-lg bg-wb-orange px-3.5 py-2 text-[13px] font-bold text-white hover:bg-[#ff7a49] cursor-pointer"
                        >
                          Open Reset Link →
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="forgot-email"
                    className="block text-[13px] font-bold text-wb-ink mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-wb-line px-4 py-3 text-[15px] focus:border-wb-ink focus:outline-none"
                  />
                </div>
                {error && (
                  <p className="text-[13px] font-medium text-[#B91C1C]">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="comic-btn flex w-full items-center justify-center gap-2 bg-wb-orange py-3 text-[15.5px] font-bold text-white cursor-pointer"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Send reset link</span>
                </button>
              </form>
            )}
          </>
        ) : resetDone ? (
          <div className="text-center">
            <CheckCircle2 className="h-12 w-12 text-wb-axis mx-auto" />
            <h1 className="mt-4 font-brand text-[26px] font-bold text-wb-ink">
              Password updated
            </h1>
            <p className="mt-2 text-[15px] text-wb-ink-2">
              Your password has been reset. You can now sign in with your new
              credentials.
            </p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="comic-btn mt-6 w-full bg-wb-orange py-3.5 text-[15.5px] font-bold text-white cursor-pointer"
            >
              Sign In
            </button>
          </div>
        ) : (
          <>
            <h1 className="font-brand text-[26px] font-bold text-wb-ink">
              Set a new password
            </h1>
            <form onSubmit={handleResetSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-[13px] font-bold text-wb-ink mb-1.5">
                  New password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-wb-line px-4 py-3 pr-11 text-[15px] focus:border-wb-ink focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-wb-ink-3 cursor-pointer"
                  >
                    {showPass ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-bold text-wb-ink mb-1.5">
                  Confirm new password
                </label>
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-wb-line px-4 py-3 text-[15px] focus:border-wb-ink focus:outline-none"
                />
              </div>
              {error && (
                <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-[13px] font-medium text-[#B91C1C]">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="comic-btn flex w-full items-center justify-center gap-2 bg-wb-orange py-3 text-[15.5px] font-bold text-white cursor-pointer"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Update password</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}

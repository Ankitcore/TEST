import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react'
import { useAccount } from '../context/useAccount'
import {
  ApiError,
  apiRequest,
  type UserPreferences,
  type UserProfile,
} from '../lib/api'

interface AuthPageProps {
  mode: 'login' | 'signup'
}

function getPasswordStrength(password: string): {
  score: number
  label: string
  color: string
} {
  if (!password) return { score: 0, label: '', color: '#e1e7e3' }
  let score = 0
  if (password.length >= 8) score += 1
  if (/[A-Za-z]/.test(password) && /[0-9]/.test(password)) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1

  if (score <= 1) return { score: 1, label: 'Weak', color: '#E5484D' }
  if (score === 2) return { score: 2, label: 'Fair', color: '#F5C518' }
  if (score === 3) return { score: 3, label: 'Good', color: '#29ABE2' }
  return { score: 4, label: 'Strong', color: '#2FB36B' }
}

export function AuthPage({ mode }: AuthPageProps) {
  const { navigate, setAuthState, googleEnabled } = useAccount()
  const isLogin = mode === 'login'

  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [termsAccepted, setTermsAccepted] = useState(false)

  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null)
  const [resendNotice, setResendNotice] = useState('')

  const strength = getPasswordStrength(password)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setUnverifiedEmail(null)
    setResendNotice('')

    if (isLogin) {
      if (!identifier.trim() || !password) {
        setError('Please enter your email or username and password.')
        return
      }
      setLoading(true)
      try {
        const res = await apiRequest<{
          ok: boolean
          user: UserProfile
          preferences: UserPreferences
        }>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            identifier: identifier.trim(),
            password,
            rememberMe,
          }),
        })
        setAuthState(res.user, res.preferences)
        navigate('/dashboard')
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message)
          if (err.code === 'EMAIL_NOT_VERIFIED' && err.email) {
            setUnverifiedEmail(err.email)
          }
        } else {
          setError('Unable to reach authentication server.')
        }
      } finally {
        setLoading(false)
      }
      return
    }

    // Signup client validation
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(username.trim())) {
      setError('Username must be 3–24 characters (letters, numbers, underscores).')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters with letters and numbers.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!termsAccepted) {
      setError('Please accept the Terms and Privacy Policy to continue.')
      return
    }

    setLoading(true)
    try {
      const res = await apiRequest<{ ok: boolean; email: string }>(
        '/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({
            fullName: fullName.trim(),
            username: username.trim(),
            email: email.trim().toLowerCase(),
            password,
            confirmPassword,
            termsAccepted,
          }),
        }
      )
      navigate('/verify-email', {
        search: `?email=${encodeURIComponent(res.email)}`,
      })
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (!unverifiedEmail) return
    await apiRequest('/api/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({ email: unverifiedEmail }),
    })
    setResendNotice('Verification email re-sent.')
    navigate('/verify-email', {
      search: `?email=${encodeURIComponent(unverifiedEmail)}`,
    })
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

      <button
        type="button"
        onClick={() => navigate('/')}
        className="mb-6 cursor-pointer focus:outline-none"
        aria-label="Constructa — home"
      >
        <img
          src="/assets/constructa-logo-cCzVX7nZ.webp"
          alt="Constructa"
          className="h-14 w-auto"
        />
      </button>

      <div className="relative w-full max-w-[460px] rounded-[24px] border-[3px] border-wb-ink bg-white p-7 sm:p-9 shadow-[6px_6px_0_#141a17]">
        <div className="-mt-11 mb-5">
          <span className="comic-tag">WORKSHOP ACCESS</span>
        </div>

        <h1 className="font-brand text-[28px] sm:text-[32px] font-bold leading-tight tracking-[-0.04em] text-wb-ink">
          {isLogin ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="mt-2 text-[15px] leading-[1.55] text-wb-ink-2">
          {isLogin
            ? 'Sign in to open your robotics dashboard and saved projects.'
            : 'Create an account to design, wire, code, and save your 3D robots.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {isLogin ? (
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-[13px] font-bold text-wb-ink mb-1.5"
              >
                Email or username
              </label>
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or ada_builder"
                className="w-full rounded-xl border border-wb-line bg-white px-4 py-3 text-[15px] text-wb-ink placeholder:text-wb-ink-3/60 focus:border-wb-ink focus:outline-none"
              />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="signup-name"
                    className="block text-[13px] font-bold text-wb-ink mb-1.5"
                  >
                    Full name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ada Lovelace"
                    className="w-full rounded-xl border border-wb-line bg-white px-3.5 py-2.5 text-[14.5px] text-wb-ink placeholder:text-wb-ink-3/60 focus:border-wb-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="signup-username"
                    className="block text-[13px] font-bold text-wb-ink mb-1.5"
                  >
                    Username
                  </label>
                  <input
                    id="signup-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ada_builder"
                    className="w-full rounded-xl border border-wb-line bg-white px-3.5 py-2.5 text-[14.5px] text-wb-ink placeholder:text-wb-ink-3/60 focus:border-wb-ink focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-[13px] font-bold text-wb-ink mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-wb-line bg-white px-4 py-2.5 text-[15px] text-wb-ink placeholder:text-wb-ink-3/60 focus:border-wb-ink focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="auth-password"
                className="block text-[13px] font-bold text-wb-ink"
              >
                Password
              </label>
              {isLogin && (
                <button
                  type="button"
                  onClick={() => navigate('/forgot-password')}
                  className="text-[12.5px] font-semibold text-wb-orange hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <input
                id="auth-password"
                type={showPass ? 'text' : 'password'}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-wb-line bg-white px-4 py-2.5 pr-11 text-[15px] text-wb-ink placeholder:text-wb-ink-3/60 focus:border-wb-ink focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPass ? 'Hide password' : 'Show password'}
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-wb-ink-3 hover:text-wb-ink cursor-pointer"
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            {!isLogin && password.length > 0 && (
              <div className="mt-2">
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className="h-1.5 rounded-full transition-colors"
                      style={{
                        backgroundColor:
                          strength.score >= step ? strength.color : '#e1e7e3',
                      }}
                    />
                  ))}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11.5px]">
                  <span className="text-wb-ink-3">
                    Min 8 chars, include letter &amp; number
                  </span>
                  <span
                    className="font-key font-semibold"
                    style={{ color: strength.color }}
                  >
                    {strength.label}
                  </span>
                </div>
              </div>
            )}
          </div>

          {!isLogin && (
            <>
              <div>
                <label
                  htmlFor="auth-confirm"
                  className="block text-[13px] font-bold text-wb-ink mb-1.5"
                >
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="auth-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-wb-line bg-white px-4 py-2.5 pr-11 text-[15px] text-wb-ink placeholder:text-wb-ink-3/60 focus:border-wb-ink focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                    onClick={() => setShowConfirm((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-wb-ink-3 hover:text-wb-ink cursor-pointer"
                  >
                    {showConfirm ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-[13px] text-wb-ink-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-wb-line accent-wb-orange"
                />
                <span>
                  I agree to the{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/privacy')}
                    className="font-semibold text-wb-ink underline cursor-pointer"
                  >
                    Terms &amp; Privacy Policy
                  </button>
                  .
                </span>
              </label>
            </>
          )}

          {isLogin && (
            <label className="flex items-center gap-2 text-[13.5px] text-wb-ink-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-wb-line accent-wb-orange"
              />
              <span>Remember me for 30 days</span>
            </label>
          )}

          {error && (
            <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#B91C1C]">
              <p>{error}</p>
              {unverifiedEmail && (
                <button
                  type="button"
                  onClick={handleResend}
                  className="mt-1.5 font-bold underline text-wb-ink cursor-pointer"
                >
                  Open verification page / resend email →
                </button>
              )}
            </div>
          )}

          {resendNotice && (
            <div className="flex items-center gap-2 rounded-xl border border-[#B7E4C7] bg-[#E8F7EE] px-3.5 py-2.5 text-[13px] font-medium text-[#1F8F55]">
              <CheckCircle2 className="h-4 w-4" />
              <span>{resendNotice}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="comic-btn flex w-full items-center justify-center gap-2 bg-wb-orange py-3.5 text-[16px] font-bold text-white cursor-pointer disabled:opacity-70"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
          </button>
        </form>

        {googleEnabled && (
          <div className="mt-4 pt-4 border-t border-wb-line">
            <a
              href="/api/auth/google"
              className="flex w-full items-center justify-center gap-2 rounded-full border border-wb-line bg-white py-2.5 text-[14px] font-semibold text-wb-ink hover:bg-wb-bench"
            >
              <span>Continue with Google</span>
            </a>
          </div>
        )}
      </div>

      <p className="mt-6 text-[14.5px] text-wb-ink-2">
        {isLogin ? 'New here? ' : 'Already have an account? '}
        <button
          type="button"
          onClick={() => navigate(isLogin ? '/signup' : '/login')}
          className="font-bold text-wb-orange hover:underline cursor-pointer"
        >
          {isLogin ? 'Create a new account' : 'Sign In'}
        </button>
      </p>
    </div>
  )
}

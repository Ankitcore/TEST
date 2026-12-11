import { useState, useRef, useEffect } from 'react'
import {
  Globe,
  ChevronDown,
  X,
  ArrowRight,
  Menu,
  User,
  Settings,
  FolderKanban,
  HelpCircle,
  LogOut,
} from 'lucide-react'
import { LANGUAGES } from '../data/siteData'
import { useAccount } from '../context/useAccount'

interface HeaderProps {
  language: string
  onLanguageChange: (code: string) => void
  onOpenStart: () => void
  onOpenLogin: () => void
}

export function Header({
  language,
  onLanguageChange,
  onOpenStart,
  onOpenLogin,
}: HeaderProps) {
  const { user, navigate, logout } = useAccount()
  const [bannerVisible, setBannerVisible] = useState(true)
  const [langOpen, setLangOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const langRef = useRef<HTMLDivElement>(null)
  const userMenuRef = useRef<HTMLDivElement>(null)

  const initials = user
    ? user.fullName
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : ''

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false)
      }
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <>
      {bannerVisible && (
        <div className="relative z-40 bg-wb-bench border-b border-wb-line px-4 py-2 text-[13px]">
          <div className="mx-auto flex max-w-[1320px] items-center justify-center gap-2 pr-7">
            <span
              className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#F5C518] border border-wb-ink text-[9px] text-wb-ink"
              aria-hidden="true"
            >
              ⚙
            </span>
            <span className="hidden sm:inline font-key text-[11px] font-semibold tracking-[0.08em] text-wb-ink-3 uppercase">
              NEW
            </span>
            <span className="font-medium text-wb-ink truncate">
              Test fields for your sensor robots
            </span>
            <button
              type="button"
              onClick={() => navigate('/updates')}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-wb-orange hover:underline cursor-pointer"
            >
              <span className="hidden sm:inline">See what&apos;s new</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-wb-ink-3 hover:bg-black/5 hover:text-wb-ink cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 h-[76px] border-b border-wb-line bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <a
              href="#top"
              className="flex items-center focus:outline-none"
              aria-label="Constructa home"
            >
              <img
                src="/assets/constructa-logo-cCzVX7nZ.webp"
                alt="Constructa"
                className="h-9 sm:h-10 w-auto select-none"
              />
            </a>
            <a
              href="https://www.atumx.in/"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-block text-[13px] font-medium text-wb-ink-3 hover:text-wb-ink transition-colors"
            >
              by AtumX
            </a>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="rounded-full px-3.5 py-2 text-[15px] font-medium text-wb-ink-2 transition-colors hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/workshop')}
                  className="rounded-full px-3.5 py-2 text-[15px] font-medium text-wb-ink-2 transition-colors hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
                >
                  Workshop
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard', { hash: '#my-projects' })}
                  className="rounded-full px-3.5 py-2 text-[15px] font-medium text-wb-ink-2 transition-colors hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
                >
                  My Projects
                </button>
                <a
                  href="#features"
                  className="rounded-full px-3.5 py-2 text-[15px] font-medium text-wb-ink-2 transition-colors hover:bg-wb-bench hover:text-wb-ink"
                >
                  Features
                </a>
                <button
                  type="button"
                  onClick={() => navigate('/community')}
                  className="rounded-full px-3.5 py-2 text-[15px] font-medium text-wb-ink-2 transition-colors hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
                >
                  Community
                </button>
              </>
            ) : (
              <>
                <a
                  href="#how"
                  className="rounded-full px-3.5 py-2 text-[15px] font-medium text-wb-ink-2 transition-colors hover:bg-wb-bench hover:text-wb-ink"
                >
                  How it works
                </a>
                <a
                  href="#features"
                  className="rounded-full px-3.5 py-2 text-[15px] font-medium text-wb-ink-2 transition-colors hover:bg-wb-bench hover:text-wb-ink"
                >
                  Features
                </a>
                <a
                  href="#whats-new"
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[15px] font-medium text-wb-ink-2 transition-colors hover:bg-wb-bench hover:text-wb-ink"
                >
                  <span>What&apos;s new</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-wb-orange" />
                </a>
                <button
                  type="button"
                  onClick={() => navigate('/community')}
                  className="rounded-full px-3.5 py-2 text-[15px] font-medium text-wb-ink-2 transition-colors hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
                >
                  Community
                </button>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div ref={langRef} className="relative">
              <button
                type="button"
                onClick={() => setLangOpen((o) => !o)}
                aria-label="Select language"
                aria-expanded={langOpen}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[14px] font-medium text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink transition-colors cursor-pointer"
              >
                <Globe className="h-4 w-4" />
                <span className="hidden sm:inline font-medium">{language}</span>
                <ChevronDown className="hidden sm:inline h-3.5 w-3.5 opacity-70" />
              </button>

              {langOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-2xl border border-wb-line bg-white p-1.5 shadow-xl z-50">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        onLanguageChange(lang.code)
                        setLangOpen(false)
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-[13.5px] transition-colors cursor-pointer ${
                        language === lang.code
                          ? 'bg-wb-bench font-semibold text-wb-ink'
                          : 'text-wb-ink-2 hover:bg-wb-bench/60 hover:text-wb-ink'
                      }`}
                    >
                      <span>{lang.label}</span>
                      <span className="font-key text-[11px] text-wb-ink-3">
                        {lang.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {user ? (
              <>
                <div ref={userMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((o) => !o)}
                    aria-label="Account menu"
                    className="inline-flex items-center gap-2 rounded-full border border-wb-line bg-wb-bench py-1 pl-1.5 pr-3 text-[14px] font-semibold text-wb-ink hover:bg-wb-line/60 transition-colors cursor-pointer"
                  >
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.fullName}
                        className="h-7 w-7 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-wb-orange text-[11px] font-bold text-white">
                        {initials}
                      </span>
                    )}
                    <span className="hidden sm:inline max-w-[110px] truncate">
                      {user.fullName}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-wb-ink-3" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-wb-line bg-white p-1.5 shadow-xl z-50">
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false)
                          navigate('/settings')
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13.5px] font-medium text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
                      >
                        <User className="h-4 w-4" />
                        <span>My Profile</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false)
                          navigate('/settings')
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13.5px] font-medium text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
                      >
                        <Settings className="h-4 w-4" />
                        <span>Account Settings</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false)
                          navigate('/dashboard')
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13.5px] font-medium text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
                      >
                        <FolderKanban className="h-4 w-4" />
                        <span>My Projects</span>
                      </button>
                      <a
                        href="#faq"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13.5px] font-medium text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink"
                      >
                        <HelpCircle className="h-4 w-4" />
                        <span>Help &amp; Support</span>
                      </a>
                      <div className="my-1 border-t border-wb-line" />
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false)
                          logout()
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13.5px] font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/workshop')}
                  className="wb-btn wb-btn-primary h-10 sm:h-11 px-3.5 sm:px-5 text-[14px] sm:text-[15px]"
                >
                  Open Workshop
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="rounded-full px-3 py-2 text-[14px] sm:text-[15px] font-medium text-wb-ink hover:bg-wb-bench transition-colors cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/signup')}
                  className="hidden sm:inline-flex rounded-full border border-wb-line px-3.5 py-2 text-[14px] font-semibold text-wb-ink hover:bg-wb-bench transition-colors cursor-pointer"
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={onOpenStart}
                  className="wb-btn wb-btn-primary h-10 sm:h-11 px-3.5 sm:px-5 text-[14px] sm:text-[15px]"
                >
                  Start Building
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              className="inline-flex lg:hidden items-center justify-center rounded-xl p-2 text-wb-ink-2 hover:bg-wb-bench cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-wb-line bg-white px-4 py-3 shadow-lg">
            <nav className="flex flex-col gap-1">
              <a
                href="#how"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[15px] font-medium text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink"
              >
                How it works
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[15px] font-medium text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink"
              >
                Features
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  navigate('/community')
                }}
                className="rounded-xl px-3 py-2.5 text-left text-[15px] font-medium text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
              >
                Community
              </button>
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    navigate('/dashboard')
                  }}
                  className="rounded-xl px-3 py-2.5 text-left text-[15px] font-semibold text-wb-orange hover:bg-wb-bench cursor-pointer"
                >
                  Dashboard
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    navigate('/login')
                  }}
                  className="rounded-xl px-3 py-2.5 text-left text-[15px] font-medium text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
                >
                  Sign In
                </button>
              )}
            </nav>
          </div>
        )}
      </header>
    </>
  )
}

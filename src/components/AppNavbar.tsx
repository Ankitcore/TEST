import { useState, useRef, useEffect } from 'react'
import {
  ChevronDown,
  User,
  Settings,
  FolderKanban,
  HelpCircle,
  LogOut,
  Box,
} from 'lucide-react'
import { useAccount } from '../context/useAccount'

export function AppNavbar() {
  const { user, route, navigate, logout } = useAccount()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  if (!user) return null

  const initials = user.fullName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <header className="sticky top-0 z-30 h-[72px] border-b border-wb-line bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1380px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center cursor-pointer"
            aria-label="Constructa home"
          >
            <img
              src="/assets/constructa-logo-cCzVX7nZ.webp"
              alt="Constructa"
              className="h-9 w-auto"
            />
          </button>
          <span className="hidden sm:inline text-[13px] font-medium text-wb-ink-3">
            by AtumX
          </span>
        </div>

        <nav
          aria-label="Authenticated navigation"
          className="hidden md:flex items-center gap-1"
        >
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
              route === '/dashboard' || route === '/account'
                ? 'bg-wb-ink text-white'
                : 'text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink'
            }`}
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => navigate('/workshop')}
            className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
              route === '/workshop'
                ? 'bg-wb-orange text-white'
                : 'text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink'
            }`}
          >
            Workshop
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard', { hash: '#my-projects' })}
            className="whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
          >
            My Projects
          </button>
          <button
            type="button"
            onClick={() => navigate('/', { hash: '#features' })}
            className="whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => navigate('/community')}
            className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
              route === '/community'
                ? 'bg-wb-ink text-white'
                : 'text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink'
            }`}
          >
            Community
          </button>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/workshop')}
            className="wb-btn wb-btn-primary hidden sm:inline-flex h-10 px-4 text-[13.5px]"
          >
            <Box className="h-3.5 w-3.5" />
            <span>Start Building</span>
          </button>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="User account menu"
              aria-expanded={menuOpen}
              className="inline-flex items-center gap-2 rounded-full border border-wb-line bg-wb-bench py-1 pl-1.5 pr-3 text-[13.5px] font-semibold text-wb-ink hover:bg-wb-line/60 transition-colors cursor-pointer"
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

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-wb-line bg-white p-1.5 shadow-xl z-50">
                <div className="px-3 py-2 border-b border-wb-line mb-1">
                  <p className="text-[13px] font-bold text-wb-ink truncate">
                    {user.fullName}
                  </p>
                  <p className="text-[11.5px] text-wb-ink-3 truncate">
                    @{user.username}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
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
                    setMenuOpen(false)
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
                    setMenuOpen(false)
                    navigate('/dashboard')
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13.5px] font-medium text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
                >
                  <FolderKanban className="h-4 w-4" />
                  <span>My Projects</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    navigate('/', { hash: '#faq' })
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13.5px] font-medium text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
                >
                  <HelpCircle className="h-4 w-4" />
                  <span>Help &amp; Support</span>
                </button>

                <div className="my-1 border-t border-wb-line" />
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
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
        </div>
      </div>
    </header>
  )
}

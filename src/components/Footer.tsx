import { useState, useRef, useEffect } from 'react'
import { Globe, ChevronDown } from 'lucide-react'
import { LANGUAGES } from '../data/siteData'
import { useAccount } from '../context/useAccount'

interface FooterProps {
  language: string
  onLanguageChange: (code: string) => void
  onOpenStart: () => void
  onOpenLogin: () => void
}

export function Footer({
  language,
  onLanguageChange,
  onOpenStart,
  onOpenLogin,
}: FooterProps) {
  const { navigate } = useAccount()
  const [langOpen, setLangOpen] = useState(false)
  const langRef = useRef<HTMLDivElement>(null)
  const activeLang = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0]

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])
  return (
    <footer className="bg-wb-bench border-t border-wb-line pt-16 pb-10">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Blurb + Socials */}
          <div className="lg:col-span-4 max-w-[320px]">
            <p className="text-[14px] leading-[1.65] text-wb-ink-2">
              Constructa is a free 3D robot workshop in your browser. Build,
              wire and code any robot, then watch it run with real physics. Made
              by AtumX, the team behind the SUBO robotics kit.
            </p>

            <p className="mt-6 text-[13.5px] font-bold text-wb-ink">
              Follow us
            </p>
            <div className="mt-3 flex items-center gap-4 text-wb-ink-2">
              <a
                href="https://www.instagram.com/constructa.io/"
                target="_blank"
                rel="noreferrer"
                aria-label="Constructa Instagram"
                className="rounded-lg p-1 hover:text-wb-ink transition-colors"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/company/atumxofficial"
                target="_blank"
                rel="noreferrer"
                aria-label="AtumX LinkedIn"
                className="rounded-lg p-1 hover:text-wb-ink transition-colors"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href="https://www.youtube.com/@AtumX"
                target="_blank"
                rel="noreferrer"
                aria-label="AtumX YouTube"
                className="rounded-lg p-1 hover:text-wb-ink transition-colors"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Constructa Links */}
          <div className="lg:col-span-2">
            <h4 className="text-[14px] font-bold text-wb-ink">Constructa</h4>
            <ul className="mt-4 space-y-2.5 text-[14px] text-wb-ink-2">
              <li>
                <a href="#how" className="hover:text-wb-ink">
                  How it works
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-wb-ink">
                  Features
                </a>
              </li>
              <li>
                <a href="#constructathon" className="hover:text-wb-ink">
                  Constructathon
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/updates')}
                  className="hover:text-wb-ink cursor-pointer"
                >
                  What&apos;s new
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenStart}
                  className="hover:text-wb-ink cursor-pointer"
                >
                  Start building
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="hover:text-wb-ink cursor-pointer"
                >
                  Log in
                </button>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="lg:col-span-2">
            <h4 className="text-[14px] font-bold text-wb-ink">Resources</h4>
            <ul className="mt-4 space-y-2.5 text-[14px] text-wb-ink-2">
              <li>
                <a href="#features" className="hover:text-wb-ink">
                  Free robot simulator with real physics
                </a>
              </li>
              <li>
                <a href="#how" className="hover:text-wb-ink">
                  Tinkercad alternative for robotics
                </a>
              </li>
              <li>
                <a
                  href="https://www.atumx.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-wb-ink"
                >
                  AtumX blog
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-wb-ink">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Community */}
          <div className="lg:col-span-2">
            <h4 className="text-[14px] font-bold text-wb-ink">Community</h4>
            <ul className="mt-4 space-y-2.5 text-[14px] text-wb-ink-2">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/community')}
                  className="hover:text-wb-ink cursor-pointer"
                >
                  Community builds
                </button>
              </li>
              <li>
                <a
                  href="https://discord.gg/QzEJ4Vrgn"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-wb-ink"
                >
                  Discord community
                </a>
              </li>
              <li>
                <a
                  href="https://www.atumx.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-wb-ink"
                >
                  AtumX
                </a>
              </li>
            </ul>
          </div>

          {/* Logo + Language Selector */}
          <div className="lg:col-span-2 flex flex-col items-start lg:items-end gap-4">
            <a href="#top" aria-label="Back to top">
              <img
                src="/assets/constructa-logo-cCzVX7nZ.webp"
                alt="Constructa"
                className="h-10 w-auto"
              />
            </a>

            <div ref={langRef} className="relative">
              <button
                type="button"
                aria-label="Language"
                aria-expanded={langOpen}
                onClick={() => setLangOpen((o) => !o)}
                className="inline-flex items-center gap-2 rounded-full border border-wb-line bg-white px-3.5 py-2 text-[13.5px] font-medium text-wb-ink shadow-xs hover:bg-wb-canvas cursor-pointer"
              >
                <Globe className="h-4 w-4 text-wb-ink-3 shrink-0" />
                <span>{activeLang.label}</span>
                <ChevronDown className="h-3.5 w-3.5 text-wb-ink-3" />
              </button>

              {langOpen && (
                <div className="absolute right-0 bottom-full mb-2 w-44 rounded-2xl border border-wb-line bg-white p-1.5 shadow-xl z-30">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        onLanguageChange(lang.code)
                        setLangOpen(false)
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-[13px] transition-colors cursor-pointer ${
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
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-14 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-t border-wb-line pt-6 text-[12.5px] text-wb-ink-3">
          <div className="flex items-center gap-2">
            <span>© 2026 AtumX Innovations Pvt Ltd</span>
            <span>·</span>
            <button
              type="button"
              onClick={() => navigate('/privacy')}
              className="hover:text-wb-ink cursor-pointer"
            >
              Privacy
            </button>
          </div>
          <div>Anna University Incubation, Chennai, India</div>
        </div>
      </div>
    </footer>
  )
}

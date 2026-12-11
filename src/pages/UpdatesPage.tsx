import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useAccount } from '../context/useAccount'
import type { AppRoute } from '../context/accountContextDef'

interface UpdateEntry {
  date: string
  pills: { label: string; style: 'new' | 'improved' | 'soon' }[]
  title: string
  body: string
  ctaLabel: string
  targetRoute: AppRoute
  targetHash?: string
}

const UPDATE_ENTRIES: UpdateEntry[] = [
  {
    date: 'Nov 30, 2026',
    pills: [{ label: 'New', style: 'new' }],
    title: 'Test fields for your sensor robots',
    body: "Try your robot on a real course: line tracks with curves and sharp corners, an obstacle course, a maze, a sumo ring, colour patches and light-and-dark mats. Its IR, ultrasonic, colour and light sensors read what's under and around it, and every field comes with a starter sketch.",
    ctaLabel: 'Open my robots →',
    targetRoute: '/account',
  },
  {
    date: 'Nov 25, 2026',
    pills: [{ label: 'New', style: 'new' }],
    title: '12 new robot parts',
    body: 'A gripper that picks things up, a 16-servo PCA9685 driver, stepper and encoder motors, continuous servos, the L298N motor driver, new wheels and more. Each one wires, codes and moves like the real part.',
    ctaLabel: 'Open my robots →',
    targetRoute: '/account',
  },
  {
    date: 'Dec 2026 · v2.0',
    pills: [{ label: 'Coming soon', style: 'soon' }],
    title: 'Robot Battles',
    body: "Build a fighter, code its moves, then battle your friends' robots in the arena. Same real physics. Last robot standing wins.",
    ctaLabel: 'Get notified',
    targetRoute: '/',
    targetHash: '#cta',
  },
  {
    date: 'Nov 11, 2026',
    pills: [
      { label: 'New', style: 'new' },
      { label: 'Improved', style: 'improved' },
    ],
    title: 'Sign in & local builder profiles',
    body: 'Save your builds, switch physics defaults, and pick up your robots right in your browser.',
    ctaLabel: 'Log in →',
    targetRoute: '/login',
  },
  {
    date: 'Nov 10, 2026',
    pills: [{ label: 'Improved', style: 'improved' }],
    title: 'Share a robot with one link',
    body: 'Links to a Community build now open that robot directly, so your friends land right on what you made.',
    ctaLabel: 'Open Community →',
    targetRoute: '/community',
  },
  {
    date: 'Nov 6, 2026',
    pills: [{ label: 'New', style: 'new' }],
    title: 'Tutorials, right in the page',
    body: 'Video walkthroughs and interactive previews play right inside Constructa without leaving the site.',
    ctaLabel: 'Watch 1-minute tour →',
    targetRoute: '/',
  },
  {
    date: 'Oct 31, 2026',
    pills: [{ label: 'Improved', style: 'improved' }],
    title: 'Community, open to everyone',
    body: 'Browse every published robot without an account. You only need one to reuse a build in your own workshop.',
    ctaLabel: 'Explore Community →',
    targetRoute: '/community',
  },
  {
    date: 'Oct 22, 2026',
    pills: [{ label: 'New', style: 'new' }],
    title: 'Your new workshop',
    body: 'A fresh dashboard for all your robots, and the whole site now speaks 11 languages.',
    ctaLabel: 'Open my robots →',
    targetRoute: '/account',
  },
]

export function UpdatesPage() {
  const { navigate, user } = useAccount()

  return (
    <div className="min-h-screen bg-white text-wb-ink">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 h-[76px] border-b border-wb-line bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="cursor-pointer"
              aria-label="Constructa home"
            >
              <img
                src="/assets/constructa-logo-cCzVX7nZ.webp"
                alt="Constructa"
                className="h-9 w-auto"
              />
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-wb-ink-2 hover:text-wb-ink cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Constructa</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate(user ? '/dashboard' : '/signup')}
            className="wb-btn wb-btn-primary h-10 px-5 text-[14px]"
          >
            {user ? 'Dashboard' : 'Start Constructa'}
          </button>
        </div>
      </header>

      {/* Hero */}
      <div className="mx-auto max-w-[960px] px-4 sm:px-6 pt-16 pb-12">
        <p className="font-key text-[12px] tracking-[0.14em] text-wb-ink-3 uppercase">
          BUILD LOG
        </p>
        <h1
          className="mt-3 font-brand font-bold text-wb-ink"
          style={{
            fontSize: 'clamp(34px, 4.6vw, 60px)',
            lineHeight: 1.04,
            letterSpacing: '-0.045em',
          }}
        >
          What&apos;s new in Constructa.
        </h1>
        <p className="mt-4 text-[17px] text-wb-ink-2">
          Every update ships free, straight to your browser. Newest first.
        </p>
      </div>

      {/* Mint Timeline */}
      <div className="mx-auto max-w-[960px] px-4 sm:px-6 pb-24">
        <div className="space-y-10">
          {UPDATE_ENTRIES.map((entry) => (
            <div
              key={entry.title}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 relative"
            >
              <div className="md:col-span-3 pt-1 font-key text-[12.5px] text-wb-ink-3">
                {entry.date}
              </div>

              <div className="md:col-span-9 relative pl-6 border-l-2 border-wb-grid">
                <span className="absolute -left-[6px] top-2 h-2.5 w-2.5 rounded-full bg-wb-axis" />

                <div className="flex flex-wrap gap-2 mb-2">
                  {entry.pills.map((p) => (
                    <span
                      key={p.label}
                      className={`rounded-full px-2.5 py-0.5 font-key text-[11px] font-semibold ${
                        p.style === 'new'
                          ? 'bg-[#E8F7EE] text-[#1F8F55]'
                          : p.style === 'improved'
                          ? 'bg-[#E6F6FD] text-[#0369A1]'
                          : 'bg-wb-ink text-white'
                      }`}
                    >
                      {p.label}
                    </span>
                  ))}
                </div>

                <h2 className="font-brand text-[22px] sm:text-[26px] font-bold tracking-[-0.03em] text-wb-ink">
                  {entry.title}
                </h2>
                <p className="mt-2.5 text-[15.5px] leading-[1.65] text-wb-ink-2">
                  {entry.body}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    if (entry.targetRoute === '/account' && !user) {
                      navigate('/login')
                    } else if (entry.targetHash) {
                      navigate(entry.targetRoute, { hash: entry.targetHash })
                    } else {
                      navigate(entry.targetRoute)
                    }
                  }}
                  className="mt-3 inline-flex items-center gap-1 text-[14px] font-bold text-wb-orange hover:underline cursor-pointer"
                >
                  <span>{entry.ctaLabel}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Orange CTA Band */}
      <footer className="bg-wb-orange text-white py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-[960px] text-center">
          <h2 className="font-brand text-[32px] sm:text-[46px] font-bold tracking-[-0.04em]">
            Try building one
          </h2>
          <p className="mt-3 text-[16px] text-white/90">
            It&apos;s free to try and opens in your browser. Use a laptop or
            desktop computer.
          </p>
          <button
            type="button"
            onClick={() => navigate(user ? '/dashboard' : '/signup')}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[15.5px] font-bold text-wb-ink shadow-md hover:bg-wb-bench cursor-pointer"
          >
            <span>Try it free</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-12 text-[12.5px] text-white/80">
            © 2026 AtumX Innovations Pvt Ltd, Chennai, India
          </p>
        </div>
      </footer>
    </div>
  )
}

import { ArrowRight } from 'lucide-react'
import { useAccount } from '../context/useAccount'

export function WhatsNewSection() {
  const { navigate } = useAccount()

  return (
    <section id="whats-new" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <p className="font-key text-[12px] font-medium tracking-[0.14em] text-wb-ink-3 uppercase">
              WHAT&apos;S NEW
            </p>
            <h2
              className="mt-3 font-brand font-bold text-wb-ink"
              style={{
                fontSize: 'clamp(32px, 4.2vw, 60px)',
                lineHeight: 1.05,
                letterSpacing: '-0.045em',
              }}
            >
              Constructa keeps
              <br />
              getting better.
            </h2>
          </div>
          <p className="max-w-[360px] text-[15px] sm:text-[16px] leading-[1.6] text-wb-ink-2 lg:text-right">
            Every update ships free, straight to your browser. Here&apos;s
            what&apos;s coming next.
          </p>
        </div>

        {/* Dark Feature Card */}
        <div className="mt-12 grid grid-cols-1 overflow-hidden rounded-[24px] bg-[#0C100E] text-white ring-1 ring-white/10 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="flex flex-col justify-between p-7 sm:p-11 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-key text-[11.5px] font-bold text-wb-ink">
                    v2.0
                  </span>
                  <span className="font-key text-[12px] text-white/60">
                    Dec 2026
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12px] text-white/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
                  <span>Coming soon</span>
                </span>
              </div>

              <h3
                className="mt-8 font-brand font-bold text-white"
                style={{
                  fontSize: 'clamp(32px, 3.6vw, 52px)',
                  lineHeight: 1.02,
                  letterSpacing: '-0.04em',
                }}
              >
                Robot Battles
              </h3>

              <p className="mt-4 text-[15px] leading-[1.6] text-white/70">
                Build a fighter, code its moves, then battle your friends&apos;
                robots in the arena.
              </p>

              <p className="mt-5 text-[17px] font-bold leading-[1.45] text-white">
                Same real physics. Last robot standing wins.
              </p>
            </div>

            <div className="mt-8 border-t border-white/10 pt-6">
              <a
                href="#cta"
                className="wb-btn wb-btn-primary h-12 px-6 text-[15px]"
              >
                Get notified
              </a>
            </div>
          </div>

          {/* Right Dramatic Arena Graphic */}
          <div
            className="relative min-h-[280px] sm:min-h-[320px] lg:col-span-7 lg:min-h-[430px] overflow-hidden"
            aria-hidden="true"
          >
            {/* Spotlight */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(55% 60% at 50% 58%, rgba(214,232,255,0.42), rgba(214,232,255,0.12) 40%, transparent 72%)',
              }}
            />

            {/* 3D Perspective Arena Grid */}
            <div className="absolute inset-x-0 bottom-0 h-[46%] overflow-hidden [perspective:260px]">
              <div
                className="h-full w-full origin-bottom [transform:rotateX(62deg)]"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.22) 1px, transparent 1px)',
                  backgroundSize: '32px 32px',
                  WebkitMaskImage:
                    'linear-gradient(to top, black 30%, transparent 95%)',
                  maskImage:
                    'linear-gradient(to top, black 30%, transparent 95%)',
                }}
              />
            </div>

            {/* Horizon Line */}
            <div className="absolute inset-x-[8%] top-[54%] h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />

            {/* Ground shadow */}
            <div className="absolute inset-x-[18%] bottom-[12%] h-3 rounded-[50%] bg-black/70 blur-md" />

            {/* Fighters + VS */}
            <div className="absolute inset-x-0 bottom-[12%] flex items-end justify-center gap-4 lg:gap-8">
              {/* Left Fighter SVG */}
              <svg
                viewBox="0 0 142 178"
                className="h-[155px] sm:h-[185px] lg:h-[235px] w-auto"
                style={{
                  filter:
                    'drop-shadow(0 0 1px rgba(255,255,255,0.55)) drop-shadow(0 0 10px rgba(190,220,255,0.18))',
                }}
              >
                {/* Head + visor */}
                <polygon points="55,14 78,12 85,26 59,30" fill="#000" />
                <polygon points="68,18 82,17 82,21 68,22" fill="#fff" />
                {/* Torso with shoulder armor */}
                <polygon points="44,36 86,34 80,82 54,82" fill="#000" />
                <polygon points="34,42 48,36 48,68 36,68" fill="#000" />
                {/* Rifle / Lance Arm */}
                <polygon points="74,40 138,44 138,49 74,52" fill="#000" />
                <polygon points="72,48 94,48 90,58 72,56" fill="#000" />
                {/* Bent Legs */}
                <polygon points="54,84 66,84 52,126 32,170 22,170 40,124" fill="#000" />
                <polygon points="68,84 80,84 92,126 98,170 86,170 78,126" fill="#000" />
              </svg>

              <span className="mb-16 font-key text-[11px] font-semibold tracking-[0.3em] text-white/70 lg:mb-24 lg:text-[13px]">
                VS
              </span>

              {/* Right Fighter SVG (mirrored with saw blade) */}
              <svg
                viewBox="0 0 158 178"
                className="h-[155px] sm:h-[185px] lg:h-[235px] w-auto -scale-x-100"
                style={{
                  filter:
                    'drop-shadow(0 0 1px rgba(255,255,255,0.55)) drop-shadow(0 0 10px rgba(190,220,255,0.18))',
                }}
              >
                {/* Head + visor */}
                <polygon points="56,22 80,18 86,34 58,36" fill="#000" />
                <polygon points="69,25 83,24 83,28 69,29" fill="#fff" />
                {/* Torso */}
                <polygon points="40,40 88,36 82,84 52,84" fill="#000" />
                {/* Saw-blade arm */}
                <polygon points="78,42 114,28 118,38 82,54" fill="#000" />
                <circle cx="124" cy="28" r="20" fill="#000" />
                {Array.from({ length: 16 }).map((_, i) => {
                  const angle = (i * 360) / 16
                  return (
                    <polygon
                      key={i}
                      points="124,0 128,11 120,11"
                      fill="#000"
                      transform={`rotate(${angle} 124 28)`}
                    />
                  )
                })}
                {/* Bent Legs */}
                <polygon points="52,86 64,86 48,128 24,170 14,170 36,126" fill="#000" />
                <polygon points="68,86 82,86 96,128 106,170 94,170 82,128" fill="#000" />
              </svg>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/updates')}
          className="mt-6 inline-flex items-center gap-2 text-[14.5px] font-semibold text-wb-ink hover:text-wb-orange transition-colors cursor-pointer"
        >
          <span>See all updates</span>
          <ArrowRight className="h-4 w-4 text-wb-orange" />
        </button>
      </div>
    </section>
  )
}

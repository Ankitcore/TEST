import { useState } from 'react'
import { Play } from 'lucide-react'
import { Hero3DCanvas, type HeroRobotType } from './Hero3DCanvas'

interface HeroSectionProps {
  onOpenStart: () => void
  onOpenTour: () => void
}

const ROBOT_OPTIONS: { id: HeroRobotType; label: string }[] = [
  { id: 'crawler', label: 'Crawler' },
  { id: 'arm', label: 'Arm' },
  { id: 'humanoid', label: 'Humanoid' },
]

export function HeroSection({ onOpenStart, onOpenTour }: HeroSectionProps) {
  const [selectedRobot, setSelectedRobot] = useState<HeroRobotType>('crawler')

  return (
    <section
      id="top"
      className="relative w-full min-h-[580px] h-[calc(100vh-76px)] max-h-[900px] overflow-hidden bg-white"
    >
      {/* Interactive Three.js 3D Workbench */}
      <Hero3DCanvas robotType={selectedRobot} />

      {/* Top subtle white horizon fade matching reference */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-white via-white/55 to-transparent"
        aria-hidden="true"
      />

      {/* Foreground Copy & Actions */}
      <div className="pointer-events-none relative z-10 mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 pt-7 sm:pt-12 lg:pt-16 xl:pt-20">
        <h1
          className="font-brand font-bold text-wb-ink max-w-[1060px]"
          style={{
            fontSize: 'clamp(34px, 4.6vw, 68px)',
            lineHeight: 1.04,
            letterSpacing: '-0.045em',
          }}
        >
          <span className="lg:whitespace-nowrap">That robot in your head?</span>
          <br />
          Build it here.
        </h1>

        <div
          className="mt-4 sm:mt-6 max-w-[540px] space-y-1"
          style={{
            fontSize: 'clamp(16px, 1.3vw, 19px)',
            lineHeight: 1.55,
          }}
        >
          <p className="font-semibold text-wb-ink">
            Give it legs. Give it wheels. Give it sensors.
          </p>
          <p className="text-wb-ink-2">
            Design, wire and code your robot in 3D.
          </p>
        </div>

        <div className="pointer-events-auto mt-5 sm:mt-8 flex flex-wrap items-center gap-3.5 sm:gap-5">
          <button
            type="button"
            onClick={onOpenStart}
            className="wb-btn wb-btn-primary h-14 px-7 text-[17px]"
          >
            Start Constructa
          </button>

          <button
            type="button"
            onClick={onOpenTour}
            className="group inline-flex items-center gap-3 text-[15px] sm:text-[16px] font-medium text-wb-ink hover:text-wb-orange transition-colors cursor-pointer"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-wb-line bg-white shadow-sm transition-transform group-hover:scale-105">
              <Play className="h-4 w-4 fill-wb-ink text-wb-ink ml-0.5" />
            </span>
            <span>Watch the 1-minute tour</span>
          </button>
        </div>
      </div>

      {/* Bottom Controls: Robot switcher + hint */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 sm:bottom-8 z-20">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div
            role="group"
            aria-label="Choose a robot"
            className="pointer-events-auto inline-flex items-center rounded-[14px] border border-wb-line bg-white/95 p-1 shadow-sm backdrop-blur-sm"
          >
            {ROBOT_OPTIONS.map((opt) => {
              const active = selectedRobot === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedRobot(opt.id)}
                  className={`rounded-[10px] px-4 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-wb-ink text-white'
                      : 'text-wb-ink-2 hover:text-wb-ink'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          <p className="hidden sm:block font-key text-[12px] text-wb-ink-3 select-none">
            Drag to rotate. Click to take it apart.
          </p>
        </div>
      </div>
    </section>
  )
}

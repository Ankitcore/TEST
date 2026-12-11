import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Save,
  Move,
  RotateCw,
  Maximize2,
  Layers,
  ArrowUpFromLine,
  Scissors,
  Magnet,
  RefreshCw,
  Crosshair,
  Grid3X3,
  Axis3D,
  Cpu,
  Play,
  Square,
  Box,
  Code2,
  Settings,
  Check,
  X,
} from 'lucide-react'
import { ELECTRONIC_GROUPS } from '../data/siteData'
import { HowItWorks3DCanvas, type HowStage } from './HowItWorks3DCanvas'
import { useAccount } from '../context/useAccount'

type ElecTab = 'elec' | 'mech' | 'wiring'
type CodeTab = 'blocks' | 'cpp'

const CODE_LINES = [
  { num: 1, text: '#include <NewPing.h>', color: 'text-[#7EE2A0]' },
  { num: 2, text: '', color: '' },
  { num: 3, text: '// ====== BO MOTORS ======', color: 'text-[#8B9BB4]' },
  { num: 4, text: 'int motorL = 5;', color: 'text-[#93C5FD]' },
  { num: 5, text: 'int motorR = 6;', color: 'text-[#93C5FD]' },
  { num: 6, text: '', color: '' },
  { num: 7, text: '// ===== ULTRASONIC ======', color: 'text-[#8B9BB4]' },
  { num: 8, text: 'NewPing sonar(9, 10);', color: 'text-[#FDE68A]' },
  { num: 9, text: '', color: '' },
  { num: 10, text: 'void loop() {', color: 'text-[#F9A8D4]' },
  { num: 11, text: '  int cm = sonar.ping_cm();', color: 'text-[#E2E8F0]' },
  { num: 12, text: '  if (cm > 20) forward();', color: 'text-[#7EE2A0]' },
  { num: 13, text: '  else turnLeft();', color: 'text-[#FDBA74]' },
  { num: 14, text: '}', color: 'text-[#F9A8D4]' },
]

export function HowItWorksSection() {
  const { navigate, user } = useAccount()
  const sectionRef = useRef<HTMLElement>(null)
  const [stage, setStage] = useState<HowStage>('intro')
  const [scrollProgress, setScrollProgress] = useState(0)
  const manualLockScrollY = useRef<number | null>(null)

  // Stage 01 CAD state
  const [activeCadTool, setActiveCadTool] = useState<string>('Move')
  const [cadToggles, setCadToggles] = useState({
    Guides: true,
    Grid: true,
    Axes: true,
    Snap: false,
    'Rot snap': false,
  })

  // Stage 02 Electronics state
  const [elecTab, setElecTab] = useState<ElecTab>('elec')
  const [wiringView, setWiringView] = useState<'workbench' | 'pin'>('workbench')
  const [selectedComponent, setSelectedComponent] = useState<string>('Arduino')

  // Stage 03 Code state
  const [codeTab, setCodeTab] = useState<CodeTab>('cpp')
  const [isRunning, setIsRunning] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const totalScrollable = el.offsetHeight - window.innerHeight
      if (totalScrollable <= 0) return

      const progress = Math.max(0, Math.min(1, -rect.top / totalScrollable))
      setScrollProgress(progress)

      if (manualLockScrollY.current !== null) {
        if (Math.abs(window.scrollY - manualLockScrollY.current) < 120) {
          return
        }
        manualLockScrollY.current = null
      }

      if (progress < 0.16) {
        setStage('intro')
      } else if (progress < 0.42) {
        setStage('cad')
      } else if (progress < 0.72) {
        setStage('elec')
        if (progress > 0.58) {
          setElecTab('wiring')
        } else {
          setElecTab('elec')
        }
      } else if (progress < 0.86) {
        setStage('code')
        setIsRunning(false)
      } else {
        setStage('simulate')
        setIsRunning(true)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const selectDockStage = (next: HowStage) => {
    manualLockScrollY.current = window.scrollY
    setStage(next)
    if (next === 'simulate') {
      setIsRunning(true)
    } else if (next === 'code') {
      setIsRunning(false)
    }
    if (next === 'elec') {
      setElecTab('elec')
    }
  }

  const toggleCadOption = (key: keyof typeof cadToggles) => {
    setCadToggles((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const objectCount = stage === 'cad' ? 3 : stage === 'elec' ? 6 : 8

  return (
    <section
      id="how"
      ref={sectionRef}
      className="relative h-[4400px] lg:h-[4950px] bg-white"
    >
      <div className="sticky top-[76px] h-[calc(100vh-76px)] min-h-[620px] w-full overflow-hidden bg-white">
        {/* 3D Workbench */}
        <HowItWorks3DCanvas
          stage={stage}
          showGrid={cadToggles.Grid}
          showAxes={cadToggles.Axes}
          isRunning={isRunning}
        />

        {/* Floating 3D part callout matching reference */}
        {stage === 'cad' && (
          <div className="pointer-events-none hidden md:block absolute right-[20%] top-[36%] z-10 rounded-full border border-wb-line bg-white/95 px-3 py-1 font-key text-[11.5px] font-medium text-wb-ink shadow-sm">
            Chassis plate · 140 × 80 mm
          </div>
        )}
        {stage === 'elec' && (
          <div className="pointer-events-none hidden md:block absolute right-[21%] top-[35%] z-10 rounded-full border border-wb-line bg-white/95 px-3 py-1 font-key text-[11.5px] font-medium text-wb-ink shadow-sm">
            Arduino UNO R3
          </div>
        )}

        {/* Top Floating Workshop Bar (stages 1-4) */}
        {stage !== 'intro' && (
          <div className="pointer-events-none absolute inset-x-0 top-4 z-20 flex justify-center px-4">
            <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-wb-line bg-white/95 px-2.5 py-1.5 shadow-md backdrop-blur-sm">
              <button
                type="button"
                onClick={() => navigate(user ? '/dashboard' : '/login')}
                className="inline-flex items-center gap-1 rounded-full bg-wb-orange px-3 py-1 text-[12.5px] font-semibold text-white hover:bg-[#ff7a49] cursor-pointer"
              >
                <ArrowLeft className="h-3 w-3" />
                <span>Dashboard</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSavedNotice(true)
                  setTimeout(() => setSavedNotice(false), 1800)
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#22A653] px-3 py-1 text-[12.5px] font-semibold text-white hover:bg-[#1e944a] cursor-pointer"
              >
                <Save className="h-3 w-3" />
                <span>Save</span>
              </button>
              <span className="px-1 text-[13px] font-semibold text-wb-ink">
                Robot car
              </span>
              {savedNotice || stage === 'elec' || stage === 'simulate' ? (
                <span className="inline-flex items-center gap-1 pr-1.5 text-[12px] font-medium text-[#22A653]">
                  <Check className="h-3.5 w-3.5" />
                  <span>Saved</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 pr-1.5 text-[12px] font-medium text-wb-ink-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-wb-orange" />
                  <span>Saving…</span>
                </span>
              )}
            </div>
          </div>
        )}

        {/* Main Content Overlay */}
        <div className="relative z-10 mx-auto flex h-full max-w-[1320px] flex-col justify-center px-4 sm:px-6 lg:px-8 pb-10">
          {stage === 'intro' && (
            <div className="max-w-[960px]">
              <h2
                className="font-brand font-bold text-wb-ink"
                style={{
                  fontSize: 'clamp(44px, 7.2vw, 112px)',
                  lineHeight: 0.98,
                  letterSpacing: '-0.05em',
                }}
              >
                All you need to
                <br />
                build, in one place.
              </h2>
              <p className="mt-6 max-w-[540px] text-[17px] sm:text-[19px] leading-[1.6] text-wb-ink-2">
                Shape the body, connect the electronics and write the code. Then
                hit Run and see your robot move.
              </p>
            </div>
          )}

          {stage === 'cad' && (
            <div className="max-w-[440px] pt-8 sm:pt-4">
              <p className="font-key text-[12px] font-medium tracking-[0.06em] text-wb-ink-3">
                01 / CAD
              </p>
              <h3 className="mt-2 font-brand text-[38px] sm:text-[52px] font-bold leading-[1.02] tracking-[-0.04em] text-wb-ink">
                Build it.
              </h3>
              <p className="mt-3 text-[15px] leading-[1.6] text-wb-ink-2">
                Sketch the chassis, drop in motors and wheels, and snap them
                together on a real 3D workbench. Every part is measured, so what
                you build here is what you&apos;d build on your desk.
              </p>

              {/* Quick Tools Card */}
              <div className="wb-panel mt-5 w-full max-w-[274px] p-3.5">
                <div className="mb-3 flex items-center justify-between text-[13px] font-semibold text-wb-ink">
                  <div className="flex items-center gap-2">
                    <span className="text-wb-ink-3 select-none">⋮⋮</span>
                    <span className="text-wb-orange">🔧</span>
                    <span>Quick Tools</span>
                  </div>
                  <span className="text-wb-ink-3">—</span>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { name: 'Move', key: 'W', icon: Move },
                    { name: 'Rotate', key: 'E', icon: RotateCw },
                    { name: 'Scale', key: 'R', icon: Maximize2 },
                    { name: 'Surface', icon: Layers },
                    { name: 'Extrude', icon: ArrowUpFromLine },
                    { name: 'Slice', icon: Scissors },
                    { name: 'Snap', toggle: true as const, icon: Magnet },
                    { name: 'Rot snap', toggle: true as const, icon: RefreshCw },
                    { name: 'Guides', toggle: true as const, icon: Crosshair },
                    { name: 'Grid', toggle: true as const, icon: Grid3X3 },
                    { name: 'Axes', toggle: true as const, icon: Axis3D },
                  ].map((tool) => {
                    const Icon = tool.icon
                    const isToggle = 'toggle' in tool && tool.toggle
                    const active = isToggle
                      ? cadToggles[tool.name as keyof typeof cadToggles]
                      : activeCadTool === tool.name
                    return (
                      <button
                        key={tool.name}
                        type="button"
                        onClick={() => {
                          if (isToggle) {
                            toggleCadOption(tool.name as keyof typeof cadToggles)
                          } else {
                            setActiveCadTool(tool.name)
                          }
                        }}
                        className={`relative flex flex-col items-center justify-center rounded-xl py-2 px-1 text-[11px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-wb-orange text-white shadow-sm'
                            : 'bg-wb-bench text-wb-ink-2 hover:bg-wb-line/60'
                        }`}
                      >
                        {'key' in tool && tool.key && (
                          <span
                            className={`absolute right-1.5 top-1 font-key text-[9px] ${
                              active ? 'text-white/80' : 'text-wb-ink-3'
                            }`}
                          >
                            {tool.key}
                          </span>
                        )}
                        <Icon className="h-4 w-4 mb-1" />
                        <span>{tool.name}</span>
                      </button>
                    )
                  })}
                </div>

                <p className="mt-3 border-t border-wb-line pt-2 font-key text-[11px] text-wb-orange">
                  Snapping wheels ×2…
                </p>
              </div>
            </div>
          )}

          {stage === 'elec' && (
            <div className="max-w-[440px] pt-8 sm:pt-4">
              <p className="font-key text-[12px] font-medium tracking-[0.06em] text-wb-ink-3">
                02 / Electronics
              </p>
              <h3 className="mt-2 font-brand text-[38px] sm:text-[52px] font-bold leading-[1.02] tracking-[-0.04em] text-wb-ink">
                Wire it.
              </h3>
              <p className="mt-3 text-[15px] leading-[1.6] text-wb-ink-2">
                Bolt an Arduino on top, add an ultrasonic sensor, then drag wires
                pin to pin. Every connection is there to see.
              </p>

              {/* ELEC Floating Card */}
              <div className="wb-panel mt-5 w-full max-w-[340px] p-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF0E9] text-wb-orange">
                      <Cpu className="h-4 w-4" />
                    </span>
                    <span className="font-key text-[12px] font-semibold text-wb-ink">
                      ELEC
                    </span>
                    <span className="text-[12px] text-wb-ink-3">
                      / {elecTab === 'elec' ? 'Elec' : elecTab === 'mech' ? 'Mech' : 'Wiring'}
                    </span>
                  </div>
                  <X className="h-3.5 w-3.5 text-wb-ink-3" />
                </div>

                {/* Tabs */}
                <div className="mt-3 flex items-center gap-1.5">
                  {(
                    [
                      { id: 'elec', label: 'Elec' },
                      { id: 'mech', label: 'Mech' },
                      { id: 'wiring', label: 'Wiring' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setElecTab(t.id)}
                      className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
                        elecTab === t.id
                          ? 'bg-wb-orange text-white'
                          : 'bg-wb-bench text-wb-ink-2 hover:text-wb-ink'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {elecTab === 'elec' && (
                  <div className="mt-3">
                    <p className="font-key text-[10px] font-semibold tracking-[0.1em] text-wb-orange uppercase">
                      ELECTRONICS
                    </p>
                    <div className="mt-2 h-[230px] space-y-2.5 overflow-y-auto pr-1">
                      {ELECTRONIC_GROUPS.map((grp) => (
                        <div
                          key={grp.title}
                          className="rounded-xl border p-2.5"
                          style={{
                            borderColor: grp.borderColor,
                            backgroundColor: grp.bgSoft,
                          }}
                        >
                          <div className="flex items-center justify-between text-[12px] font-semibold text-wb-ink">
                            <span className="flex items-center gap-1.5">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: grp.accent }}
                              />
                              <span>{grp.title}</span>
                              <span
                                className="font-key text-[11px]"
                                style={{ color: grp.accent }}
                              >
                                {grp.count}
                              </span>
                            </span>
                            <span className="text-[10px] text-wb-ink-3">▾</span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-wb-ink-3">
                            {grp.description}
                          </p>
                          <div className="mt-2 space-y-1.5">
                            {grp.items.map((item) => {
                              const active = selectedComponent === item.name
                              return (
                                <button
                                  key={item.name}
                                  type="button"
                                  onClick={() => setSelectedComponent(item.name)}
                                  className={`w-full rounded-lg border px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                                    active
                                      ? 'border-wb-orange bg-white shadow-xs'
                                      : 'border-white/80 bg-white/85 hover:bg-white'
                                  }`}
                                >
                                  <div className="text-[12px] font-semibold text-wb-ink">
                                    {item.name}
                                  </div>
                                  <div className="text-[10.5px] text-wb-ink-3">
                                    {item.subtitle}
                                  </div>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {elecTab === 'mech' && (
                  <div className="mt-3 space-y-2 h-[250px] overflow-y-auto">
                    <p className="font-key text-[10px] font-semibold tracking-[0.1em] text-wb-ink-3 uppercase">
                      MECHANICAL PARTS
                    </p>
                    {[
                      { name: 'Chassis Plate', desc: '140 × 80 mm rounded deck' },
                      { name: 'BO Motor ×2', desc: 'Dual shaft geared DC motor' },
                      { name: 'Rubber Wheel ×2', desc: '65 mm diameter traction wheel' },
                      { name: 'Caster Wheel', desc: 'Front 360° swivel ball' },
                      { name: 'Servo Bracket', desc: 'SG90 / MG90S mount' },
                    ].map((part) => (
                      <div
                        key={part.name}
                        className="rounded-xl border border-wb-line bg-wb-bench/60 px-3 py-2"
                      >
                        <div className="text-[12px] font-semibold text-wb-ink">
                          {part.name}
                        </div>
                        <div className="text-[11px] text-wb-ink-3">{part.desc}</div>
                      </div>
                    ))}
                  </div>
                )}

                {elecTab === 'wiring' && (
                  <div className="mt-3">
                    <div className="grid grid-cols-2 rounded-xl bg-wb-bench p-1 text-[12px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setWiringView('workbench')}
                        className={`rounded-lg py-1.5 cursor-pointer ${
                          wiringView === 'workbench'
                            ? 'bg-white text-wb-orange shadow-xs'
                            : 'text-wb-ink-2'
                        }`}
                      >
                        Workbench
                      </button>
                      <button
                        type="button"
                        onClick={() => setWiringView('pin')}
                        className={`rounded-lg py-1.5 cursor-pointer ${
                          wiringView === 'pin'
                            ? 'bg-white text-wb-orange shadow-xs'
                            : 'text-wb-ink-2'
                        }`}
                      >
                        Pick a Pin
                      </button>
                    </div>

                    {wiringView === 'workbench' ? (
                      <div className="mt-2.5 rounded-xl border border-wb-line bg-[#FAFBFB] p-2.5">
                        <svg viewBox="0 0 280 138" className="w-full h-auto">
                          {/* Arduino */}
                          <rect x="12" y="14" width="84" height="46" rx="6" fill="#0F8A8A" />
                          <text x="54" y="38" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono">
                            ARDUINO
                          </text>
                          <text x="54" y="51" textAnchor="middle" fill="#a7f3d0" fontSize="7" fontFamily="JetBrains Mono">
                            UNO
                          </text>
                          {/* Ultrasonic */}
                          <rect x="160" y="32" width="66" height="32" rx="5" fill="#2453D6" />
                          <circle cx="179" cy="46" r="7" fill="#fff" />
                          <circle cx="207" cy="46" r="7" fill="#fff" />
                          <text x="193" y="60" textAnchor="middle" fill="#dbeafe" fontSize="6" fontFamily="JetBrains Mono">
                            ULTRASONIC
                          </text>
                          {/* Motors */}
                          <rect x="14" y="102" width="52" height="26" rx="4" fill="#F5C518" />
                          <text x="40" y="118" textAnchor="middle" fill="#141a17" fontSize="6.5" fontWeight="700">
                            BO MOTOR
                          </text>
                          <rect x="210" y="102" width="52" height="26" rx="4" fill="#F5C518" />
                          <text x="236" y="118" textAnchor="middle" fill="#141a17" fontSize="6.5" fontWeight="700">
                            BO MOTOR
                          </text>
                          {/* Wires */}
                          <path d="M 76 14 C 120 2, 165 8, 178 32" fill="none" stroke="#22C55E" strokeWidth="2" />
                          <path d="M 86 14 C 130 6, 176 14, 198 32" fill="none" stroke="#EC4899" strokeWidth="2" />
                          <path d="M 60 60 C 90 88, 150 86, 176 64" fill="none" stroke="#EF4444" strokeWidth="2" />
                          <path d="M 72 60 C 102 95, 168 92, 198 64" fill="none" stroke="#141A17" strokeWidth="2" />
                          <path d="M 28 60 L 28 102" fill="none" stroke="#38BDF8" strokeWidth="2" />
                        </svg>
                        <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-wb-ink-3">
                          <span className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1">
                              <span className="h-0.5 w-2.5 bg-[#EF4444]" /> Power
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <span className="h-0.5 w-2.5 bg-wb-ink" /> GND
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <span className="h-0.5 w-2.5 bg-wb-orange" /> Signal
                            </span>
                          </span>
                          <span className="font-key">4/6 wires</span>
                        </div>
                        <p className="mt-1 font-key text-[10.5px] text-wb-orange">
                          Wiring D5 → Motor A…
                        </p>
                      </div>
                    ) : (
                      <div className="mt-2.5 space-y-1.5 rounded-xl border border-wb-line bg-[#FAFBFB] p-3 font-key text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-wb-ink-3">D5 → Motor L</span>
                          <span className="text-[#22A653]">Connected</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-wb-ink-3">D6 → Motor R</span>
                          <span className="text-[#22A653]">Connected</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-wb-ink-3">D9 → Trig</span>
                          <span className="text-[#22A653]">Connected</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-wb-ink-3">D10 → Echo</span>
                          <span className="text-[#22A653]">Connected</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {(stage === 'code' || stage === 'simulate') && (
            <div className="max-w-[440px] pt-8 sm:pt-4">
              <p className="font-key text-[12px] font-medium tracking-[0.06em] text-wb-ink-3">
                03 / Code
              </p>
              <h3 className="mt-2 font-brand text-[38px] sm:text-[52px] font-bold leading-[1.02] tracking-[-0.04em] text-wb-ink">
                Code it.
              </h3>
              <p className="mt-3 text-[15px] leading-[1.6] text-wb-ink-2">
                Write the sketch in blocks or C++ and upload it. The board wakes
                up, the sensor pings and your car drives, with real physics
                deciding the rest.
              </p>

              {/* Code Floating Card */}
              <div className="wb-panel mt-5 w-full max-w-[360px] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[13px] font-bold text-wb-ink">
                      {codeTab === 'cpp' ? 'C++ Coding' : 'Block Coding'}
                    </span>
                    <span className="ml-2 text-[11.5px] text-wb-ink-3">
                      Arduino sketch
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11.5px] font-medium ${
                      isRunning ? 'text-[#22A653]' : 'text-wb-ink-3'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isRunning ? 'bg-[#22A653]' : 'bg-wb-ink-3/60'
                      }`}
                    />
                    <span>{isRunning ? 'Running' : 'Idle'}</span>
                  </span>
                </div>

                <div className="mt-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCodeTab('blocks')}
                    className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
                      codeTab === 'blocks'
                        ? 'bg-wb-orange text-white'
                        : 'bg-wb-bench text-wb-ink-2 hover:text-wb-ink'
                    }`}
                  >
                    Block Coding
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeTab('cpp')}
                    className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
                      codeTab === 'cpp'
                        ? 'bg-wb-orange text-white'
                        : 'bg-wb-bench text-wb-ink-2 hover:text-wb-ink'
                    }`}
                  >
                    C++ Coding
                  </button>
                </div>

                {codeTab === 'cpp' ? (
                  <div className="mt-3 h-[210px] overflow-hidden rounded-xl bg-[#030617] p-3 font-key text-[11.5px] leading-[1.45]">
                    {isRunning ? (
                      CODE_LINES.map((line) => (
                        <div key={line.num} className="flex">
                          <span className="w-6 shrink-0 select-none text-right pr-2.5 text-[#4B5874]">
                            {line.num}
                          </span>
                          <span className={line.color || 'text-white'}>
                            {line.text || '\u00A0'}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="flex items-center">
                        <span className="w-6 shrink-0 select-none text-right pr-2.5 text-[#4B5874]">
                          1
                        </span>
                        <span className="inline-block h-4 w-2 bg-[#22B35E] animate-caret" />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 h-[210px] space-y-1.5 rounded-xl border border-wb-line bg-[#FAFBFB] p-3 font-ui text-[12px] font-semibold text-white">
                    <div className="inline-block rounded-lg bg-[#F5A623] px-3 py-1.5">
                      when started
                    </div>
                    <div className="rounded-lg bg-[#14B8A6] px-3 py-1.5 w-fit">
                      repeat forever
                    </div>
                    <div className="ml-3 rounded-lg bg-[#3B82F6] px-3 py-1.5 w-fit">
                      if sonar cm &gt; 20 → forward()
                    </div>
                    <div className="ml-3 rounded-lg bg-[#A855F7] px-3 py-1.5 w-fit">
                      else → turnLeft()
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setIsRunning((r) => !r)}
                  className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#177A3C] text-[13.5px] font-semibold text-white hover:bg-[#1f8f48] transition-colors cursor-pointer"
                >
                  {isRunning ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-white" />
                      <span>Running on Arduino UNO</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-white" />
                      <span>Run</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Vertical Dock (Desktop / Tablet) */}
        <nav
          aria-label="How it works steps"
          className="hidden md:flex flex-col items-center gap-1 rounded-[18px] border border-wb-line bg-white/95 p-1.5 shadow-lg backdrop-blur-sm absolute right-6 top-1/2 -translate-y-1/2 z-20"
        >
          {(
            [
              { id: 'cad', label: 'CAD', icon: Box },
              { id: 'elec', label: 'ELEC', icon: Cpu },
              { id: 'code', label: 'CODE', icon: Code2 },
              { id: 'simulate', label: 'SIMULATE', icon: Play },
            ] as const
          ).map((item) => {
            const Icon = item.icon
            const active = stage === item.id || (stage === 'intro' && item.id === 'cad')
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectDockStage(item.id)}
                className={`flex w-16 flex-col items-center justify-center gap-1 rounded-xl py-2.5 text-[10px] font-key font-semibold tracking-wide transition-colors cursor-pointer ${
                  active
                    ? 'bg-wb-orange text-white shadow-sm'
                    : 'text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            )
          })}
          <div className="flex w-16 flex-col items-center justify-center gap-1 rounded-xl py-2.5 text-[10px] font-key text-wb-ink-3">
            <Settings className="h-4 w-4" />
            <span>SETTINGS</span>
          </div>
          <div className="mt-1 h-1 w-10 overflow-hidden rounded-full bg-wb-line">
            <div
              className="h-full bg-wb-orange transition-all duration-150"
              style={{ width: `${Math.max(12, Math.round(scrollProgress * 100))}%` }}
            />
          </div>
        </nav>

        {/* Mobile Stage Switcher */}
        <div className="md:hidden absolute inset-x-4 bottom-12 z-20">
          <div className="rounded-2xl border border-wb-line bg-white/95 p-1.5 shadow-md backdrop-blur-sm">
            <div className="grid grid-cols-3 gap-1 text-[12px] font-semibold">
              <button
                type="button"
                onClick={() => selectDockStage('cad')}
                className={`rounded-xl py-2 cursor-pointer ${
                  stage === 'intro' || stage === 'cad'
                    ? 'bg-wb-ink text-white'
                    : 'text-wb-ink-2'
                }`}
              >
                01 CAD
              </button>
              <button
                type="button"
                onClick={() => selectDockStage('elec')}
                className={`rounded-xl py-2 cursor-pointer ${
                  stage === 'elec' ? 'bg-wb-ink text-white' : 'text-wb-ink-2'
                }`}
              >
                02 Electronics
              </button>
              <button
                type="button"
                onClick={() => selectDockStage('simulate')}
                className={`rounded-xl py-2 cursor-pointer ${
                  stage === 'code' || stage === 'simulate'
                    ? 'bg-wb-ink text-white'
                    : 'text-wb-ink-2'
                }`}
              >
                03 Code
              </button>
            </div>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-wb-line">
              <div
                className="h-full bg-wb-orange transition-all duration-150"
                style={{ width: `${Math.max(15, Math.round(scrollProgress * 100))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Bottom Status Bar */}
        <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between border-t border-wb-line bg-white/90 px-4 sm:px-6 py-2 text-[11.5px] text-wb-ink-3 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <span>Objects: {objectCount}</span>
            {stage === 'cad' && <span>Selected: Wheels ×2</span>}
            {stage === 'elec' && <span>Selected: Jumper wires</span>}
            {(stage === 'code' || stage === 'simulate') && (
              <span className={isRunning ? 'text-[#22A653] font-medium' : ''}>
                {isRunning ? 'Running on Arduino UNO' : 'No selection'}
              </span>
            )}
          </div>
          <div className="hidden lg:block truncate">
            Shortcuts: 1-0 add shape · W/E/R move-rotate-scale · G grid · A axes · Del delete · Ctrl+Z/Y undo/redo · F fit
          </div>
        </div>
      </div>
    </section>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Play, Square, Check } from 'lucide-react'
import { ENVIRONMENTS, STARTER_KIT_ITEMS, type EnvironmentId } from '../data/siteData'

function PhysicsSimulatorPreview() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [env, setEnv] = useState<EnvironmentId>('mars')
  const [simulating, setSimulating] = useState(true)
  const [panelTab, setPanelTab] = useState<'simulator' | 'robot' | 'physics'>('simulator')

  const envRef = useRef(env)
  const simRef = useRef(simulating)

  useEffect(() => {
    envRef.current = env
    simRef.current = simulating
  }, [env, simulating])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let y = 0
    let vy = 0
    let x = 210
    let vx = 1.2
    let phase = 0
    let tilt = 0

    const render = () => {
      raf = requestAnimationFrame(render)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth || 640
      const h = canvas.clientHeight || 520
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr
        canvas.height = h * dpr
      }

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, w, h)

      const groundY = h * 0.68
      const activeEnv = envRef.current
      const isSim = simRef.current

      // Physics step
      if (isSim) {
        const g =
          activeEnv === 'earth'
            ? 0.42
            : activeEnv === 'mars'
            ? 0.18
            : activeEnv === 'moon'
            ? 0.08
            : 0
        if (activeEnv === 'zerog') {
          phase += 0.04
          y = -48 + Math.sin(phase * 0.7) * 26
          tilt = Math.sin(phase * 0.5) * 0.14
          x += Math.cos(phase * 0.4) * 0.5
        } else {
          phase += activeEnv === 'earth' ? 0.14 : activeEnv === 'mars' ? 0.1 : 0.07
          vy += g
          y += vy
          if (y >= 0) {
            y = 0
            vy =
              activeEnv === 'moon'
                ? -3.4
                : activeEnv === 'mars'
                ? -2.8
                : -1.8
          }
          x += vx
          if (x > w * 0.55 || x < w * 0.16) vx *= -1
          tilt = Math.sin(phase) * 0.03
        }
      } else {
        y += (0 - y) * 0.12
        tilt += (0 - tilt) * 0.12
      }

      // Ground line
      ctx.strokeStyle = '#9fd8b7'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(w * 0.06, groundY)
      ctx.lineTo(w * 0.62, groundY)
      ctx.stroke()

      // Draw side-view crawler robot
      const rx = Math.min(Math.max(x, 120), w * 0.52)
      const ry = groundY - 68 + y

      ctx.save()
      ctx.translate(rx, ry)
      ctx.rotate(tilt)

      // Legs (front & back)
      const legStride = isSim ? Math.sin(phase) * 0.32 : 0
      ;[
        [-58, 16, legStride],
        [54, 16, -legStride],
      ].forEach(([lx, ly, ang]) => {
        ctx.save()
        ctx.translate(lx, ly)
        // Joint cap
        ctx.fillStyle = '#141a17'
        ctx.beginPath()
        ctx.arc(0, 0, 7, 0, Math.PI * 2)
        ctx.fill()

        ctx.rotate(ang)
        ctx.strokeStyle = '#1b4de4'
        ctx.lineWidth = 9
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(-12, 24)
        ctx.lineTo(2, 48)
        ctx.stroke()
        ctx.restore()
      })

      // Red rounded chassis
      ctx.fillStyle = '#d81b28'
      ctx.beginPath()
      ctx.roundRect(-84, -22, 168, 40, 10)
      ctx.fill()

      // Top blue Arduino + dome
      ctx.fillStyle = '#0967c7'
      ctx.fillRect(-52, -30, 78, 8)
      ctx.fillStyle = '#141a17'
      ctx.beginPath()
      ctx.moveTo(-40, -30)
      ctx.lineTo(-34, -44)
      ctx.lineTo(-22, -44)
      ctx.lineTo(-16, -30)
      ctx.closePath()
      ctx.fill()
      ctx.fillRect(34, -28, 28, 6)

      // Ultrasonic cylinders on right face
      ctx.fillStyle = '#1b4de4'
      ctx.fillRect(84, -14, 6, 26)
      ctx.fillStyle = '#cbd5e1'
      ctx.beginPath()
      ctx.roundRect(90, -14, 14, 11, 4)
      ctx.roundRect(90, -1, 14, 11, 4)
      ctx.fill()

      ctx.restore()
      ctx.restore()
    }

    render()
    return () => cancelAnimationFrame(raf)
  }, [])

  const currentEnv = ENVIRONMENTS.find((e) => e.id === env) ?? ENVIRONMENTS[2]

  return (
    <div className="wb-grid-bg relative w-full border-b border-wb-line overflow-hidden flex flex-col sm:block sm:min-h-[420px] lg:min-h-[540px]">
      <canvas ref={canvasRef} className="block h-[240px] sm:h-full w-full sm:min-h-[420px] lg:min-h-[540px]" />

      {/* Floating SIMULATE Card */}
      <div className="wb-panel mx-4 mb-4 sm:mx-0 sm:mb-0 sm:absolute sm:right-6 sm:top-6 sm:w-[220px] p-3.5">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#FFF0E9] text-wb-orange">
            <Play className="h-3 w-3 fill-wb-orange" />
          </span>
          <span className="font-key text-[11px] font-bold text-wb-ink">
            SIMULATE
          </span>
          <span className="text-[11px] text-wb-ink-3">/ Simulator</span>
        </div>

        <div className="mt-2.5 flex items-center gap-1">
          {(
            [
              { id: 'simulator', label: 'Simulator' },
              { id: 'robot', label: 'Robot' },
              { id: 'physics', label: 'Physics' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPanelTab(tab.id)}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                panelTab === tab.id
                  ? 'bg-wb-orange text-white'
                  : 'bg-wb-bench text-wb-ink-2 hover:text-wb-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {panelTab === 'simulator' && (
          <>
            <p className="mt-3 font-key text-[9.5px] font-semibold tracking-[0.08em] text-wb-ink-3 uppercase">
              SIMULATION
            </p>
            <button
              type="button"
              onClick={() => setSimulating((s) => !s)}
              className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#ECC23A] py-2 text-[12px] font-semibold text-wb-ink hover:bg-[#e5b828] transition-colors cursor-pointer"
            >
              {simulating ? (
                <>
                  <Square className="h-3 w-3 fill-wb-ink" />
                  <span>Stop Simulation</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-wb-ink" />
                  <span>Start Simulation</span>
                </>
              )}
            </button>

            <p className="mt-3 font-key text-[9.5px] font-semibold tracking-[0.08em] text-wb-ink-3 uppercase">
              ENVIRONMENT
            </p>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {ENVIRONMENTS.map((item) => {
                const active = env === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setEnv(item.id)}
                    className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-wb-orange text-white'
                        : 'bg-wb-bench text-wb-ink-2 hover:text-wb-ink'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: active ? '#ffffff' : item.dotColor,
                      }}
                    />
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </div>

            <p className="mt-2.5 font-key text-[11px] text-wb-ink-3">
              Gravity: <span className="text-wb-ink font-semibold">{currentEnv.gravity.toFixed(2)} m/s²</span>
            </p>
          </>
        )}

        {panelTab === 'robot' && (
          <div className="mt-3 space-y-1.5 text-[11px] font-key text-wb-ink-2">
            <div className="flex justify-between">
              <span>Chassis mass</span>
              <span className="text-wb-ink font-semibold">340 g</span>
            </div>
            <div className="flex justify-between">
              <span>Servos ×4</span>
              <span className="text-wb-ink font-semibold">1.8 kg·cm</span>
            </div>
            <div className="flex justify-between">
              <span>MCU</span>
              <span className="text-wb-ink font-semibold">UNO R3</span>
            </div>
          </div>
        )}

        {panelTab === 'physics' && (
          <div className="mt-3 space-y-1.5 text-[11px] font-key text-wb-ink-2">
            <div className="flex justify-between">
              <span>Friction</span>
              <span className="text-wb-ink font-semibold">0.78 μ</span>
            </div>
            <div className="flex justify-between">
              <span>Restitution</span>
              <span className="text-wb-ink font-semibold">0.24</span>
            </div>
            <div className="flex justify-between">
              <span>Substeps</span>
              <span className="text-wb-ink font-semibold">60 Hz</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function FeaturesSection() {
  const [receiptTick, setReceiptTick] = useState(0)
  const [wireTick, setWireTick] = useState(0)
  const [codeTick, setCodeTick] = useState(0)
  const [sliced, setSliced] = useState(true)
  const [browserTick, setBrowserTick] = useState(0)

  return (
    <section
      id="features"
      className="bg-white py-20 sm:py-28 border-t border-wb-line/60"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <p className="font-key text-[12px] font-medium tracking-[0.14em] text-wb-ink-3 uppercase">
              FEATURES
            </p>
            <h2
              className="mt-3 font-brand font-bold text-wb-ink"
              style={{
                fontSize: 'clamp(32px, 4.2vw, 60px)',
                lineHeight: 1.05,
                letterSpacing: '-0.045em',
              }}
            >
              Why builders
              <br />
              choose Constructa.
            </h2>
          </div>
          <p className="max-w-[380px] text-[15px] sm:text-[16px] leading-[1.6] text-wb-ink-2 lg:text-right">
            Don&apos;t take our word for it. Every card below is a tiny piece of
            Constructa. Hover to play it again.
          </p>
        </div>

        {/* Bento Feature Grid */}
        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {/* Card 1: Physics that tells the truth (2x2 on desktop) */}
          <article className="wb-panel overflow-hidden md:col-span-2 lg:col-span-2 lg:row-span-2 flex flex-col">
            <PhysicsSimulatorPreview />
            <div className="p-6 sm:p-7">
              <h3 className="font-brand text-[22px] font-bold leading-tight tracking-[-0.035em] text-wb-ink">
                Physics that tells the truth.
              </h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-wb-ink-2">
                Switch to the Moon or Zero-G and press Start. Gravity, mass and
                torque decide how your robot moves.
              </p>
            </div>
          </article>

          {/* Card 2: No parts to buy */}
          <article
            onMouseEnter={() => setReceiptTick((t) => t + 1)}
            className="wb-panel overflow-hidden flex flex-col group"
          >
            <div
              key={receiptTick}
              className="wb-grid-bg relative flex h-[220px] items-center justify-center border-b border-wb-line p-5 overflow-hidden"
            >
              <div className="relative w-full max-w-[270px] rounded-2xl border border-wb-line bg-white p-4 shadow-sm">
                <span
                  className="absolute -right-2 -top-3 rotate-6 rounded-xl border-2 border-wb-orange bg-white px-2.5 py-0.5 font-brand text-[19px] font-extrabold text-wb-orange shadow-sm transition-transform duration-300 group-hover:scale-110"
                  style={{ animation: 'wb-pop 0.45s cubic-bezier(0.3,1.4,0.5,1) both' }}
                >
                  ₹0
                </span>
                <p className="font-key text-[9.5px] tracking-[0.12em] text-wb-ink-3 uppercase">
                  TYPICAL STARTER KIT
                </p>
                <div className="mt-2 space-y-1 text-[11px] font-ui text-wb-ink-2">
                  {STARTER_KIT_ITEMS.map((item) => (
                    <div key={item.label} className="flex justify-between gap-2">
                      <span>{item.label}</span>
                      <span className="font-key text-wb-ink-3">{item.price}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-wb-line pt-2 text-[12px] font-bold text-wb-ink">
                  <span>Total</span>
                  <span className="relative font-key">
                    <span>₹4,000</span>
                    <span className="absolute inset-x-[-3px] top-1/2 h-[2px] -translate-y-1/2 bg-[#E5484D]" />
                  </span>
                </div>
              </div>
            </div>
            <div className="p-6">
              <h3 className="font-brand text-[22px] font-bold leading-tight tracking-[-0.035em] text-wb-ink">
                No parts to buy.
              </h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-wb-ink-2">
                Test every idea for free. Build the real robot only when it
                works.
              </p>
            </div>
          </article>

          {/* Card 3: Wiring you can see */}
          <article
            onMouseEnter={() => setWireTick((t) => t + 1)}
            className="wb-panel overflow-hidden flex flex-col group"
          >
            <div
              key={wireTick}
              className="wb-grid-bg relative flex h-[220px] flex-col items-center justify-center border-b border-wb-line p-5 overflow-hidden"
            >
              <svg viewBox="0 0 280 124" className="w-full max-w-[270px] h-auto">
                {/* Arduino Teal Box */}
                <rect x="20" y="38" width="90" height="62" rx="10" fill="#0F8A8A" />
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <rect
                    key={i}
                    x={30 + i * 12}
                    y="43"
                    width="6"
                    height="5"
                    rx="1"
                    fill="#F5C518"
                  />
                ))}
                <text
                  x="65"
                  y="76"
                  textAnchor="middle"
                  fill="#fff"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="JetBrains Mono"
                >
                  ARDUINO
                </text>

                {/* Ultrasonic Blue Box */}
                <rect x="166" y="48" width="76" height="44" rx="9" fill="#2453D6" />
                <circle cx="188" cy="70" r="10" fill="#fff" />
                <circle cx="188" cy="70" r="4" fill="#141a17" />
                <circle cx="220" cy="70" r="10" fill="#fff" />
                <circle cx="220" cy="70" r="4" fill="#141a17" />

                {/* Animated Orange Bezier Wire */}
                <path
                  d="M 93 45 C 122 8, 178 10, 198 48"
                  fill="none"
                  stroke="#FF6B35"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <circle cx="93" cy="45" r="3.5" fill="#FF6B35" />
                <circle cx="198" cy="48" r="3.5" fill="#FF6B35" />

                {/* Green Ping Arcs */}
                <path
                  d="M 248 56 A 16 16 0 0 1 248 84"
                  fill="none"
                  stroke="#2FB36B"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="wb-ping"
                />
                <path
                  d="M 255 50 A 24 24 0 0 1 255 90"
                  fill="none"
                  stroke="#2FB36B"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  className="wb-ping"
                  style={{ animationDelay: '0.35s' }}
                />
              </svg>

              <div
                className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-white px-3 py-1 text-[11.5px] font-semibold text-[#1F8F55] shadow-xs"
                style={{ animation: 'wb-pop 0.45s cubic-bezier(0.3,1.4,0.5,1) both' }}
              >
                <Check className="h-3.5 w-3.5" />
                <span>Sensor connected · 24 cm</span>
              </div>
            </div>
            <div className="p-6">
              <h3 className="font-brand text-[22px] font-bold leading-tight tracking-[-0.035em] text-wb-ink">
                Wiring you can see.
              </h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-wb-ink-2">
                Drag a wire pin to pin. Sensors only work once they&apos;re
                wired right.
              </p>
            </div>
          </article>

          {/* Card 4: Blocks become real code */}
          <article
            onMouseEnter={() => setCodeTick((t) => t + 1)}
            className="wb-panel overflow-hidden flex flex-col"
          >
            <div
              key={codeTick}
              className="wb-grid-bg relative flex h-[220px] items-center justify-center gap-2 border-b border-wb-line px-4 overflow-hidden"
            >
              <div className="w-[46%] space-y-1.5 font-ui text-[10px] font-semibold text-white">
                <div className="rounded-lg bg-[#F5A623] px-2.5 py-1.5 w-fit">
                  when started
                </div>
                <div className="rounded-lg bg-[#14B8A6] px-2.5 py-1.5 w-fit">
                  repeat forever
                </div>
                <div className="ml-2.5 rounded-lg bg-[#3B82F6] px-2.5 py-1.5 w-fit">
                  servo pin 9 → 90°
                </div>
                <div className="ml-2.5 rounded-lg bg-[#A855F7] px-2.5 py-1.5 w-fit">
                  wait 500 ms
                </div>
              </div>

              <span className="font-key text-[15px] text-wb-ink-3">→</span>

              <pre className="w-[46%] rounded-[10px] bg-[#030617] p-3 font-key text-[9.5px] leading-[1.55] text-[#7EE2A0] shadow-sm overflow-hidden">
                <span className="block" style={{ animation: 'wb-rise 0.35s 0.05s both' }}>
                  {'void loop() {'}
                </span>
                <span className="block" style={{ animation: 'wb-rise 0.35s 0.18s both' }}>
                  {'  servo.write(90);'}
                </span>
                <span className="block" style={{ animation: 'wb-rise 0.35s 0.3s both' }}>
                  {'  delay(500);'}
                </span>
                <span className="block" style={{ animation: 'wb-rise 0.35s 0.42s both' }}>
                  {'}'}
                </span>
              </pre>
            </div>
            <div className="p-6">
              <h3 className="font-brand text-[22px] font-bold leading-tight tracking-[-0.035em] text-wb-ink">
                Blocks become real code.
              </h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-wb-ink-2">
                Snap blocks together and get real Arduino C++, ready for a real
                board.
              </p>
            </div>
          </article>

          {/* Card 5: A blank canvas, not a kit */}
          <article
            onMouseEnter={() => setSliced(true)}
            onMouseLeave={() => setSliced(false)}
            onClick={() => setSliced((s) => !s)}
            className="wb-panel overflow-hidden flex flex-col cursor-pointer"
          >
            <div className="wb-grid-bg relative flex h-[220px] items-center justify-center border-b border-wb-line p-4 overflow-hidden">
              <svg viewBox="0 0 320 200" className="w-full max-w-[300px] h-auto">
                {/* Dimension top */}
                <line x1="80" y1="36" x2="146" y2="36" stroke="#48524d" strokeWidth="1" />
                <line x1="80" y1="31" x2="80" y2="41" stroke="#48524d" strokeWidth="1" />
                <line x1="146" y1="31" x2="146" y2="41" stroke="#48524d" strokeWidth="1" />
                <rect x="97" y="26" width="32" height="16" rx="4" fill="#fff" stroke="#e1e7e3" />
                <text x="113" y="37.5" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono" fill="#141a17">
                  2.00
                </text>

                {/* Left half */}
                <g
                  style={{
                    transform: sliced ? 'translate(-6px, 0px)' : 'translate(8px, 0px)',
                    transition: 'transform 600ms cubic-bezier(0.2, 0.8, 0.2, 1)',
                  }}
                >
                  <polygon points="70,66 138,66 154,84 86,84" fill="#CF5C95" stroke="#7FD3E0" strokeWidth="1.5" />
                  <polygon points="86,84 154,84 154,122 86,122" fill="#9C3A6E" stroke="#7FD3E0" strokeWidth="1.5" />
                  <polygon points="70,66 86,84 86,122 70,104" fill="#7E2C58" stroke="#7FD3E0" strokeWidth="1.5" />
                </g>

                {/* Right half */}
                <g
                  style={{
                    transform: sliced ? 'translate(10px, 0px)' : 'translate(-12px, 0px)',
                    transition: 'transform 600ms cubic-bezier(0.2, 0.8, 0.2, 1)',
                  }}
                >
                  <polygon points="150,66 246,66 262,84 166,84" fill="#C92A2A" />
                  <polygon points="166,84 262,84 262,122 166,122" fill="#9B1C1C" />
                  <polygon points="150,66 166,84 166,122 150,104" fill="#7F1D1D" />
                </g>

                {/* Dimension bottom dashed */}
                <line
                  x1="64"
                  y1="146"
                  x2="150"
                  y2="146"
                  stroke="#48524d"
                  strokeWidth="1"
                  strokeDasharray="4 3"
                />
                <rect x="90" y="137" width="34" height="16" rx="4" fill="#fff" stroke="#e1e7e3" />
                <text x="107" y="148.5" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono" fill="#141a17">
                  {sliced ? '5.62' : '11.02'}
                </text>
              </svg>

              <span className="absolute bottom-3 right-3 rounded-full border border-wb-line bg-white px-2.5 py-0.5 font-key text-[10.5px] text-wb-ink-2 shadow-xs">
                {sliced ? 'Selected: half · 5.62' : 'Box · 11.02 × 2 × 2'}
              </span>
            </div>
            <div className="p-6">
              <h3 className="font-brand text-[22px] font-bold leading-tight tracking-[-0.035em] text-wb-ink">
                A blank canvas, not a kit.
              </h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-wb-ink-2">
                Shape any part with real CAD tools: slice, combine, extrude, all
                to exact size.
              </p>
            </div>
          </article>

          {/* Card 6: Runs on your laptop */}
          <article
            onMouseEnter={() => setBrowserTick((t) => t + 1)}
            className="wb-panel overflow-hidden flex flex-col"
          >
            <div
              key={browserTick}
              className="wb-grid-bg relative flex h-[220px] items-center justify-center border-b border-wb-line p-4 overflow-hidden"
            >
              <div className="w-full max-w-[300px] overflow-hidden rounded-xl border border-wb-line bg-white shadow-md">
                {/* Browser chrome */}
                <div className="flex items-center gap-2 border-b border-wb-line bg-wb-bench px-3 py-1.5">
                  <div className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#E5484D]" />
                    <span className="h-2 w-2 rounded-full bg-[#F5C518]" />
                    <span className="h-2 w-2 rounded-full bg-[#2FB36B]" />
                  </div>
                  <div className="flex-1 rounded-md bg-white px-2 py-0.5 text-center font-key text-[9.5px] text-wb-ink-2 border border-wb-line/70">
                    constructa.atumx.in
                  </div>
                </div>

                {/* Mini workshop toolbar */}
                <div className="flex items-center justify-between border-b border-wb-line px-3 py-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-brand text-[10px] font-bold text-wb-orange">
                      Constructa
                    </span>
                    <span className="text-[10px] text-wb-ink-3">
                      Untitled robot
                    </span>
                  </div>
                  <span className="rounded-md bg-wb-orange px-2 py-0.5 text-[9.5px] font-bold text-white">
                    Save
                  </span>
                </div>

                {/* Mini grid canvas */}
                <div className="wb-grid-bg flex h-[86px] items-center justify-center">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-white px-3 py-1 text-[11px] font-semibold text-wb-axis shadow-xs"
                    style={{ animation: 'wb-pop 0.45s cubic-bezier(0.3,1.4,0.5,1) both' }}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Workshop ready</span>
                  </span>
                </div>
              </div>
            </div>
            <div className="p-6">
              <h3 className="font-brand text-[22px] font-bold leading-tight tracking-[-0.035em] text-wb-ink">
                Runs on your laptop.
              </h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-wb-ink-2">
                Open a browser and start building. Nothing to install, nothing
                to pay.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}

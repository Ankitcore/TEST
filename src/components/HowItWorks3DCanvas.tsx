import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export type HowStage = 'intro' | 'cad' | 'elec' | 'code' | 'simulate'

interface HowItWorks3DCanvasProps {
  stage: HowStage
  showGrid: boolean
  showAxes: boolean
  isRunning: boolean
}

function makeRoundedRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const hw = w / 2
  const hh = h / 2
  s.moveTo(-hw + r, -hh)
  s.lineTo(hw - r, -hh)
  s.quadraticCurveTo(hw, -hh, hw, -hh + r)
  s.lineTo(hw, hh - r)
  s.quadraticCurveTo(hw, hh, hw - r, hh)
  s.lineTo(-hw + r, hh)
  s.quadraticCurveTo(-hw, hh, -hw, hh - r)
  s.lineTo(-hw, -hh + r)
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh)
  return s
}

function makeUnoTex() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 192
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#0967c7'
  ctx.fillRect(0, 0, 256, 192)
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 34px sans-serif'
  ctx.fillText('UNO', 54, 86)
  ctx.font = 'bold 11px monospace'
  ctx.fillText('ARDUINO', 54, 104)
  ctx.fillStyle = '#141a17'
  ctx.fillRect(72, 118, 128, 34)
  ctx.fillStyle = '#eab308'
  for (let i = 0; i < 14; i++) {
    ctx.fillRect(62 + i * 11, 12, 6, 10)
    ctx.fillRect(74 + i * 11, 170, 6, 10)
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function makeWheel() {
  const g = new THREE.Group()
  const tireGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.24, 32)
  tireGeo.rotateX(Math.PI / 2)
  const tire = new THREE.Mesh(
    tireGeo,
    new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.72 })
  )
  tire.castShadow = true
  g.add(tire)

  const rimGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.255, 24)
  rimGeo.rotateX(Math.PI / 2)
  const rim = new THREE.Mesh(
    rimGeo,
    new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.4 })
  )
  g.add(rim)

  // 6-spoke star
  const spokeMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.5 })
  for (let i = 0; i < 3; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.268), spokeMat)
    spoke.rotation.z = (i * Math.PI) / 3
    g.add(spoke)
  }
  return g
}

export function HowItWorks3DCanvas({
  stage,
  showGrid,
  showAxes,
  isRunning,
}: HowItWorks3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const stateRef = useRef({ stage, showGrid, showAxes, isRunning })

  useEffect(() => {
    stateRef.current = { stage, showGrid, showAxes, isRunning }
  }, [stage, showGrid, showAxes, isRunning])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const scene = new THREE.Scene()
    const w = container.clientWidth || 1440
    const h = container.clientHeight || 760

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100)
    camera.position.set(4.6, 5.2, 7.2)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(w, h)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    container.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight(0xffffff, 0xdde5e0, 1.35))
    const dir = new THREE.DirectionalLight(0xffffff, 1.4)
    dir.position.set(5, 9, 4.5)
    dir.castShadow = true
    dir.shadow.mapSize.set(1024, 1024)
    scene.add(dir)

    // Grid & Axes
    const grid = new THREE.GridHelper(44, 56, 0xcfe8d6, 0xcfe8d6)
    ;(grid.material as THREE.Material).transparent = true
    ;(grid.material as THREE.Material).opacity = 0.85
    scene.add(grid)

    const axesGroup = new THREE.Group()
    const axX = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-22, 0.004, 0),
        new THREE.Vector3(22, 0.004, 0),
      ]),
      new THREE.LineBasicMaterial({ color: 0x2fb36b, transparent: true, opacity: 0.72 })
    )
    const axZ = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0.004, -22),
        new THREE.Vector3(0, 0.004, 22),
      ]),
      new THREE.LineBasicMaterial({ color: 0x29abe2, transparent: true, opacity: 0.72 })
    )
    axesGroup.add(axX, axZ)
    scene.add(axesGroup)

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 36),
      new THREE.ShadowMaterial({ opacity: 0.13 })
    )
    shadowPlane.rotation.x = -Math.PI / 2
    shadowPlane.position.y = 0.002
    shadowPlane.receiveShadow = true
    scene.add(shadowPlane)

    // Car Assembly
    const carAnchor = new THREE.Group()
    carAnchor.position.set(1.35, 0, 0.15)
    scene.add(carAnchor)

    // Chassis plate (140 x 80 mm scale)
    const shape = makeRoundedRectShape(2.6, 1.65, 0.14)
    const plateGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 3,
    })
    plateGeo.rotateX(-Math.PI / 2)
    plateGeo.center()
    const chassis = new THREE.Mesh(
      plateGeo,
      new THREE.MeshStandardMaterial({ color: 0xd81b28, roughness: 0.36 })
    )
    chassis.position.y = 0.62
    chassis.castShadow = true
    chassis.receiveShadow = true
    carAnchor.add(chassis)

    // CAD Gizmo arrows
    const gizmo = new THREE.Group()
    gizmo.position.set(0, 0.85, 0)
    const makeArrow = (dirVec: THREE.Vector3, color: number) =>
      new THREE.ArrowHelper(dirVec, new THREE.Vector3(0, 0, 0), 0.9, color, 0.18, 0.12)
    gizmo.add(makeArrow(new THREE.Vector3(0, 1, 0), 0x22c55e))
    gizmo.add(makeArrow(new THREE.Vector3(1, 0, 0), 0xef4444))
    gizmo.add(makeArrow(new THREE.Vector3(0, 0, 1), 0x2563eb))
    carAnchor.add(gizmo)

    // Wheels + BO motors (Stage 2+)
    const mechGroup = new THREE.Group()
    const wheelL = makeWheel()
    wheelL.position.set(0.35, 0.62, -0.98)
    const wheelR = makeWheel()
    wheelR.position.set(0.35, 0.62, 0.98)
    const motorMat = new THREE.MeshStandardMaterial({ color: 0xf5c518, roughness: 0.45 })
    const motorL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.35), motorMat)
    motorL.position.set(0.35, 0.42, -0.58)
    const motorR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.35), motorMat)
    motorR.position.set(0.35, 0.42, 0.58)
    const caster = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.4 })
    )
    caster.position.set(-0.95, 0.18, 0)
    mechGroup.add(wheelL, wheelR, motorL, motorR, caster)
    carAnchor.add(mechGroup)

    // Electronics (Arduino UNO + battery + sensor)
    const unoTex = makeUnoTex()
    const elecGroup = new THREE.Group()
    const uno = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.06, 0.85),
      new THREE.MeshStandardMaterial({ map: unoTex, roughness: 0.45 })
    )
    uno.position.set(0.28, 0.72, 0.05)
    uno.castShadow = true
    const usb = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.18, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 0.5, roughness: 0.3 })
    )
    usb.position.set(-0.22, 0.82, -0.15)
    const batt = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.35, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.5 })
    )
    batt.position.set(-0.62, 0.88, -0.22)
    batt.castShadow = true
    const driver = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.24, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x141a17, roughness: 0.55 })
    )
    driver.position.set(-0.65, 0.82, 0.32)
    driver.castShadow = true
    elecGroup.add(uno, usb, batt, driver)
    carAnchor.add(elecGroup)

    // Ultrasonic + arched jumper wires (Stage 3/4)
    const wiredGroup = new THREE.Group()
    const ultraBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.42, 0.88),
      new THREE.MeshStandardMaterial({ color: 0x1359d1, roughness: 0.4 })
    )
    ultraBoard.position.set(1.26, 0.88, 0)
    ultraBoard.castShadow = true
    wiredGroup.add(ultraBoard)
    ;[-0.21, 0.21].forEach((zOff) => {
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.145, 0.145, 0.24, 24).rotateZ(Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0xb8bfc7, metalness: 0.45, roughness: 0.3 })
      )
      cyl.position.set(1.4, 0.88, zOff)
      cyl.castShadow = true
      wiredGroup.add(cyl)
    })

    // Colorful arched jumper wires
    const wireColors = [0x22c55e, 0xef4444, 0x3b82f6, 0xa855f7, 0xf97316, 0x14b8a6]
    wireColors.forEach((col, i) => {
      const zStart = -0.3 + i * 0.12
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.3 + (i % 2) * 0.2, 0.76, zStart),
        new THREE.Vector3(0.75, 1.38 + (i % 3) * 0.1, zStart * 0.65),
        new THREE.Vector3(1.24, 0.92, -0.22 + i * 0.09),
      ])
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 20, 0.025, 8, false),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })
      )
      tube.castShadow = true
      wiredGroup.add(tube)
    })

    // Ultrasonic ping rings
    const pingRings: THREE.Mesh[] = []
    for (let i = 0; i < 2; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.025, 12, 32),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 })
      )
      ring.rotation.y = Math.PI / 2
      ring.position.set(1.65, 0.88, 0)
      wiredGroup.add(ring)
      pingRings.push(ring)
    }

    carAnchor.add(wiredGroup)

    const onResize = () => {
      if (!container) return
      const nw = container.clientWidth || 1440
      const nh = container.clientHeight || 760
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh)
    }
    window.addEventListener('resize', onResize)

    let raf = 0
    const clock = new THREE.Clock()

    const animate = () => {
      raf = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()
      const { stage: st, showGrid: sg, showAxes: sa, isRunning: running } = stateRef.current

      grid.visible = sg
      axesGroup.visible = sa

      const isMobile = (container.clientWidth || 1440) < 768
      const basePosX = isMobile ? 0 : 1.35
      carAnchor.position.x = basePosX

      if (st === 'intro') {
        carAnchor.visible = false
        camera.position.lerp(new THREE.Vector3(4.2, 4.6, 7.6), 0.08)
        camera.lookAt(0, 0.3, 0)
      } else {
        carAnchor.visible = true
        gizmo.visible = st === 'cad'
        mechGroup.visible = st !== 'cad'
        elecGroup.visible = st === 'elec' || st === 'code' || st === 'simulate'
        wiredGroup.visible = st === 'code' || st === 'simulate'

        const targetCam =
          st === 'cad'
            ? new THREE.Vector3(3.8, 3.8, 5.4)
            : st === 'elec'
            ? new THREE.Vector3(3.6, 3.5, 4.8)
            : new THREE.Vector3(3.9, 3.1, 4.7)

        camera.position.lerp(targetCam, 0.08)
        camera.lookAt(isMobile ? 0 : 0.25, 0.65, 0)
        carAnchor.rotation.y =
          st === 'cad'
            ? -0.35 + Math.sin(t * 0.5) * 0.08
            : st === 'elec'
            ? -0.45 + Math.sin(t * 0.45) * 0.06
            : -0.52 + Math.sin(t * 0.4) * 0.05

        if (running && (st === 'code' || st === 'simulate')) {
          wheelL.rotation.z -= 0.09
          wheelR.rotation.z -= 0.09
          pingRings.forEach((ring, i) => {
            const phase = (t * 1.1 + i * 0.5) % 1
            ring.visible = true
            ring.position.x = 1.62 + phase * 0.85
            ring.scale.setScalar(0.8 + phase * 1.15)
            ;(ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.85
          })
        } else {
          pingRings.forEach((r) => {
            r.visible = false
          })
        }
      }

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      unoTex.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={mountRef}
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
    />
  )
}

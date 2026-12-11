import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export type HeroRobotType = 'crawler' | 'arm' | 'humanoid'

interface Hero3DCanvasProps {
  robotType: HeroRobotType
}

interface ExplodablePart {
  mesh: THREE.Object3D
  basePos: THREE.Vector3
  baseRot: THREE.Euler
  explodeVec: THREE.Vector3
  explodeRot: THREE.Euler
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

function makeExtrudedBox(
  w: number,
  h: number,
  d: number,
  r: number,
  color: number,
  roughness = 0.42
) {
  const shape = makeRoundedRectShape(w, d, r)
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: h,
    bevelEnabled: true,
    bevelThickness: Math.min(r * 0.35, 0.05),
    bevelSize: Math.min(r * 0.35, 0.05),
    bevelSegments: 3,
  })
  geo.rotateX(-Math.PI / 2)
  geo.center()
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.06,
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function makeUnoTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 192
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#0967c7'
  ctx.fillRect(0, 0, 256, 192)
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 34px sans-serif'
  ctx.fillText('UNO', 54, 86)
  ctx.font = 'bold 12px monospace'
  ctx.fillText('ARDUINO', 54, 105)
  ctx.fillStyle = '#141a17'
  ctx.fillRect(72, 118, 128, 34)
  ctx.fillStyle = '#eab308'
  for (let i = 0; i < 14; i++) {
    ctx.fillRect(62 + i * 11, 12, 6, 10)
    ctx.fillRect(74 + i * 11, 170, 6, 10)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeOledTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 96
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#07111a'
  ctx.fillRect(0, 0, 128, 96)
  ctx.fillStyle = '#38bdf8'
  const heights = [20, 44, 30, 56, 40, 26, 48, 34]
  heights.forEach((h, i) => {
    ctx.fillRect(14 + i * 13, 72 - h, 8, h)
  })
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeArduinoGroup(unoTex: THREE.Texture) {
  const g = new THREE.Group()
  const pcbMat = new THREE.MeshStandardMaterial({
    map: unoTex,
    roughness: 0.45,
    metalness: 0.08,
  })
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.85), pcbMat)
  pcb.castShadow = true
  g.add(pcb)

  const usb = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.18, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 0.55, roughness: 0.3 })
  )
  usb.position.set(-0.48, 0.11, -0.18)
  usb.castShadow = true
  g.add(usb)

  const dc = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.18, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.5 })
  )
  dc.position.set(-0.48, 0.11, 0.22)
  dc.castShadow = true
  g.add(dc)

  const headerMat = new THREE.MeshStandardMaterial({ color: 0x111518, roughness: 0.5 })
  const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.07), headerMat)
  h1.position.set(0.08, 0.07, -0.36)
  g.add(h1)
  const h2 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.07), headerMat)
  h2.position.set(0.12, 0.07, 0.36)
  g.add(h2)

  return g
}

function makeUltrasonicGroup() {
  const g = new THREE.Group()
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.42, 0.88),
    new THREE.MeshStandardMaterial({ color: 0x1359d1, roughness: 0.4 })
  )
  board.castShadow = true
  g.add(board)

  const cylGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.22, 24)
  cylGeo.rotateZ(Math.PI / 2)
  const cylMat = new THREE.MeshStandardMaterial({
    color: 0xb8bfc7,
    metalness: 0.45,
    roughness: 0.3,
  })
  const darkInnerMat = new THREE.MeshStandardMaterial({ color: 0x1d242b, roughness: 0.7 })

  ;[-0.21, 0.21].forEach((zOff) => {
    const c = new THREE.Mesh(cylGeo, cylMat)
    c.position.set(0.13, 0, zOff)
    c.castShadow = true
    g.add(c)

    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 0.02, 20).rotateZ(Math.PI / 2),
      darkInnerMat
    )
    inner.position.set(0.235, 0, zOff)
    g.add(inner)
  })
  return g
}

export function Hero3DCanvas({ robotType }: Hero3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const robotTypeRef = useRef<HeroRobotType>(robotType)
  const buildRobotRef = useRef<((type: HeroRobotType) => void) | null>(null)

  useEffect(() => {
    robotTypeRef.current = robotType
    if (buildRobotRef.current) {
      buildRobotRef.current(robotType)
    }
  }, [robotType])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const scene = new THREE.Scene()
    const width = container.clientWidth || 1440
    const height = container.clientHeight || 820

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100)
    camera.position.set(4.5, 5.2, 6.9)
    camera.lookAt(0, 0.45, 0)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    container.appendChild(renderer.domElement)

    // Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xdde5e0, 1.35)
    scene.add(hemi)

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.45)
    dirLight.position.set(5.5, 9.5, 4.5)
    dirLight.castShadow = true
    dirLight.shadow.mapSize.width = 1024
    dirLight.shadow.mapSize.height = 1024
    dirLight.shadow.camera.near = 1
    dirLight.shadow.camera.far = 25
    const d = 6.5
    dirLight.shadow.camera.left = -d
    dirLight.shadow.camera.right = d
    dirLight.shadow.camera.top = d
    dirLight.shadow.camera.bottom = -d
    dirLight.shadow.bias = -0.0005
    scene.add(dirLight)

    const fillLight = new THREE.DirectionalLight(0xeef7ff, 0.55)
    fillLight.position.set(-5, 3, -4)
    scene.add(fillLight)

    // Workbench Grid + Axes
    const gridGroup = new THREE.Group()
    const gridSize = 44
    const gridDivs = 56
    const gridHelper = new THREE.GridHelper(gridSize, gridDivs, 0xcfe8d6, 0xcfe8d6)
    const gridMat = gridHelper.material as THREE.Material
    gridMat.transparent = true
    gridMat.opacity = 0.85
    gridGroup.add(gridHelper)

    // Green X Axis & Blue Z Axis lines
    const axisXMat = new THREE.LineBasicMaterial({
      color: 0x2fb36b,
      transparent: true,
      opacity: 0.72,
    })
    const axisXGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-22, 0.004, 0),
      new THREE.Vector3(22, 0.004, 0),
    ])
    gridGroup.add(new THREE.Line(axisXGeo, axisXMat))

    const axisZMat = new THREE.LineBasicMaterial({
      color: 0x29abe2,
      transparent: true,
      opacity: 0.72,
    })
    const axisZGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.004, -22),
      new THREE.Vector3(0, 0.004, 22),
    ])
    gridGroup.add(new THREE.Line(axisZGeo, axisZMat))

    // Shadow catcher plane
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 36),
      new THREE.ShadowMaterial({ opacity: 0.13 })
    )
    shadowPlane.rotation.x = -Math.PI / 2
    shadowPlane.position.y = 0.002
    shadowPlane.receiveShadow = true
    gridGroup.add(shadowPlane)
    scene.add(gridGroup)

    // Shared textures
    const unoTex = makeUnoTexture()
    const oledTex = makeOledTexture()

    // Robot Stage Group
    const robotAnchor = new THREE.Group()
    scene.add(robotAnchor)

    let currentRobotRoot = new THREE.Group()
    robotAnchor.add(currentRobotRoot)

    let parts: ExplodablePart[] = []
    let animatedJoints: { obj: THREE.Object3D; axis: 'x' | 'y' | 'z'; amp: number; phase: number; base: number }[] = []
    let isExploded = false
    let explodeProgress = 0

    const updateRobotOffset = () => {
      const w = container.clientWidth || 1440
      const h = container.clientHeight || 820
      if (w >= 1024) {
        robotAnchor.position.set(1.75, 0, h < 700 ? 0.05 : 0.25)
        camera.position.set(4.6, h < 700 ? 5.5 : 5.1, h < 700 ? 7.4 : 6.8)
        camera.lookAt(0.4, 0.5, 0)
      } else if (w >= 640) {
        robotAnchor.position.set(0.3, 0, 1.1)
        camera.position.set(4.9, 5.8, 8.8)
        camera.lookAt(0, 0.85, 0.3)
      } else {
        robotAnchor.position.set(0, 0, 1.9)
        camera.position.set(5.2, 6.6, 11.4)
        camera.lookAt(0, 1.5, 0.7)
      }
    }
    updateRobotOffset()

    function registerPart(
      obj: THREE.Object3D,
      explodeVec: THREE.Vector3,
      explodeRot = new THREE.Euler(0.2, 0.2, 0.15)
    ) {
      parts.push({
        mesh: obj,
        basePos: obj.position.clone(),
        baseRot: obj.rotation.clone(),
        explodeVec,
        explodeRot,
      })
    }

    function buildCrawler() {
      const root = new THREE.Group()
      root.position.y = 0.78

      // Main red chassis
      const chassis = makeExtrudedBox(2.15, 0.44, 1.48, 0.14, 0xd81b28, 0.38)
      root.add(chassis)
      registerPart(chassis, new THREE.Vector3(0, 0.2, 0), new THREE.Euler(0, 0, 0))

      // 4 silver corner bolts
      const boltGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.04, 12)
      const boltMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.6, roughness: 0.3 })
      ;[
        [-0.9, 0.23, -0.58],
        [0.9, 0.23, -0.58],
        [-0.9, 0.23, 0.58],
        [0.9, 0.23, 0.58],
      ].forEach(([bx, by, bz]) => {
        const b = new THREE.Mesh(boltGeo, boltMat)
        b.position.set(bx, by, bz)
        root.add(b)
      })

      // Arduino UNO
      const uno = makeArduinoGroup(unoTex)
      uno.position.set(-0.34, 0.26, -0.08)
      root.add(uno)
      registerPart(uno, new THREE.Vector3(-0.4, 1.15, -0.2), new THREE.Euler(0.15, -0.25, 0.1))

      // Black dome module
      const domeGroup = new THREE.Group()
      domeGroup.position.set(0.55, 0.25, 0.22)
      const domeBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.08, 0.42),
        new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.5 })
      )
      const domeCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.155, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0x111316, roughness: 0.25, metalness: 0.2 })
      )
      domeCap.position.y = 0.08
      domeGroup.add(domeBase, domeCap)
      root.add(domeGroup)
      registerPart(domeGroup, new THREE.Vector3(0.45, 1.0, 0.35), new THREE.Euler(-0.2, 0.3, 0.15))

      // Mini OLED + switch
      const oled = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.06, 0.3),
        new THREE.MeshStandardMaterial({ map: oledTex, roughness: 0.35 })
      )
      oled.position.set(0.54, 0.25, -0.32)
      root.add(oled)
      registerPart(oled, new THREE.Vector3(0.4, 1.25, -0.45), new THREE.Euler(0.25, 0.2, -0.2))

      // Ultrasonic front
      const ultra = makeUltrasonicGroup()
      ultra.position.set(1.08, -0.02, 0)
      root.add(ultra)
      registerPart(ultra, new THREE.Vector3(1.25, 0.35, 0), new THREE.Euler(0, 0.2, -0.15))

      // 4 articulated blue legs
      const legCorners = [
        { x: 0.72, z: 0.74, dirZ: 1, phase: 0 },
        { x: -0.72, z: 0.74, dirZ: 1, phase: Math.PI },
        { x: 0.72, z: -0.74, dirZ: -1, phase: Math.PI },
        { x: -0.72, z: -0.74, dirZ: -1, phase: 0 },
      ]

      const legBlue = new THREE.MeshStandardMaterial({ color: 0x1649e0, roughness: 0.35 })
      const footMat = new THREE.MeshStandardMaterial({ color: 0x111518, roughness: 0.7 })

      legCorners.forEach(({ x, z, dirZ, phase }) => {
        const legPivot = new THREE.Group()
        legPivot.position.set(x, -0.03, z)

        const hip = makeExtrudedBox(0.28, 0.26, 0.24, 0.05, 0x1649e0, 0.35)
        legPivot.add(hip)

        const femur = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.56), legBlue)
        femur.position.set(0, -0.04, dirZ * 0.3)
        femur.rotation.x = dirZ * 0.45
        femur.castShadow = true
        legPivot.add(femur)

        const tibia = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.11), legBlue)
        tibia.position.set(0, -0.42, dirZ * 0.56)
        tibia.rotation.x = -dirZ * 0.18
        tibia.castShadow = true
        legPivot.add(tibia)

        const foot = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), footMat)
        foot.position.set(0, -0.71, dirZ * 0.61)
        legPivot.add(foot)

        root.add(legPivot)
        registerPart(
          legPivot,
          new THREE.Vector3(x * 0.9, -0.25, dirZ * 1.05),
          new THREE.Euler(dirZ * 0.3, 0.2, x * 0.2)
        )
        animatedJoints.push({ obj: legPivot, axis: 'y', amp: 0.09, phase, base: 0 })
      })

      return root
    }

    function buildArm() {
      const root = new THREE.Group()

      // Turntable base
      const baseDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.22, 0.1, 48),
        new THREE.MeshStandardMaterial({ color: 0xe6e8eb, roughness: 0.5 })
      )
      baseDisc.position.y = 0.05
      baseDisc.receiveShadow = true
      baseDisc.castShadow = true
      root.add(baseDisc)
      registerPart(baseDisc, new THREE.Vector3(0, -0.1, 0), new THREE.Euler(0, 0, 0))

      // UNO on front of turntable
      const uno = makeArduinoGroup(unoTex)
      uno.position.set(0.32, 0.13, 0.42)
      uno.rotation.y = 0.55
      root.add(uno)
      registerPart(uno, new THREE.Vector3(0.75, 0.6, 0.85), new THREE.Euler(0.15, 0.3, 0.1))

      // Teal rotating turret
      const turret = new THREE.Group()
      turret.position.set(-0.22, 0.3, -0.18)

      const turretCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.34, 0.38, 28),
        new THREE.MeshStandardMaterial({ color: 0xf26d1d, roughness: 0.35 })
      )
      turretCyl.castShadow = true
      turret.add(turretCyl)

      const servo1 = makeExtrudedBox(0.56, 0.32, 0.36, 0.06, 0x0f8a8a, 0.4)
      servo1.position.set(0, 0.3, 0)
      turret.add(servo1)

      // Upper Arm Boom
      const boomPivot = new THREE.Group()
      boomPivot.position.set(0, 0.35, 0)
      const arm1 = makeExtrudedBox(0.28, 1.05, 0.24, 0.08, 0xf26d1d, 0.35)
      arm1.position.set(-0.08, 0.48, 0)
      arm1.rotation.z = 0.18
      boomPivot.add(arm1)

      const servo2 = makeExtrudedBox(0.46, 0.28, 0.32, 0.05, 0x0f8a8a, 0.4)
      servo2.position.set(-0.18, 0.98, 0)
      boomPivot.add(servo2)

      // Forearm + claw
      const forearmPivot = new THREE.Group()
      forearmPivot.position.set(-0.18, 1.02, 0)

      const arm2 = makeExtrudedBox(0.95, 0.22, 0.24, 0.07, 0xf26d1d, 0.35)
      arm2.position.set(0.42, 0.18, 0)
      arm2.rotation.z = 0.22
      forearmPivot.add(arm2)

      const wristServo = makeExtrudedBox(0.42, 0.26, 0.3, 0.05, 0x0f8a8a, 0.4)
      wristServo.position.set(0.86, 0.28, 0)
      forearmPivot.add(wristServo)

      const jaw1 = makeExtrudedBox(0.38, 0.1, 0.12, 0.03, 0xf26d1d, 0.35)
      jaw1.position.set(1.16, 0.24, 0.12)
      jaw1.rotation.y = -0.25
      const jaw2 = makeExtrudedBox(0.38, 0.1, 0.12, 0.03, 0xf26d1d, 0.35)
      jaw2.position.set(1.16, 0.24, -0.12)
      jaw2.rotation.y = 0.25
      forearmPivot.add(jaw1, jaw2)

      boomPivot.add(forearmPivot)
      turret.add(boomPivot)
      root.add(turret)

      registerPart(turret, new THREE.Vector3(-0.35, 0.55, -0.3), new THREE.Euler(0.1, -0.2, 0.1))
      animatedJoints.push({ obj: turret, axis: 'y', amp: 0.22, phase: 0, base: -0.3 })
      animatedJoints.push({ obj: forearmPivot, axis: 'z', amp: 0.12, phase: 1.2, base: 0 })

      return root
    }

    function buildHumanoid() {
      const root = new THREE.Group()

      const blueMat = new THREE.MeshStandardMaterial({ color: 0x1649e0, roughness: 0.35 })
      const tealMat = new THREE.MeshStandardMaterial({ color: 0x0f8a8a, roughness: 0.38 })

      // Torso
      const torso = makeExtrudedBox(1.32, 1.38, 0.52, 0.12, 0x1649e0, 0.35)
      torso.position.set(0, 2.02, 0)
      root.add(torso)
      registerPart(torso, new THREE.Vector3(0, 0.5, 0), new THREE.Euler(0, 0.1, 0))

      // Chest UNO
      const uno = makeArduinoGroup(unoTex)
      uno.position.set(0, 2.26, 0.29)
      uno.rotation.x = Math.PI / 2
      root.add(uno)
      registerPart(uno, new THREE.Vector3(0, 0.7, 0.9), new THREE.Euler(0.2, 0, 0))

      // Head (orange bezel + OLED)
      const headGroup = new THREE.Group()
      headGroup.position.set(0, 2.95, 0)
      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.28, 12),
        new THREE.MeshStandardMaterial({ color: 0x22262b })
      )
      neck.position.y = -0.14
      const headBox = makeExtrudedBox(0.5, 0.44, 0.28, 0.08, 0xf26d1d, 0.35)
      const face = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.3, 0.04),
        new THREE.MeshStandardMaterial({ map: oledTex, roughness: 0.3 })
      )
      face.position.z = 0.145
      headGroup.add(neck, headBox, face)
      root.add(headGroup)
      registerPart(headGroup, new THREE.Vector3(0, 1.35, 0.2), new THREE.Euler(-0.2, 0.25, 0))
      animatedJoints.push({ obj: headGroup, axis: 'y', amp: 0.15, phase: 0.5, base: 0 })

      // Arms (left & right)
      ;[-1, 1].forEach((side) => {
        const armGroup = new THREE.Group()
        armGroup.position.set(side * 0.88, 2.52, 0)

        const shoulder = makeExtrudedBox(0.34, 0.34, 0.32, 0.06, 0x1649e0, 0.35)
        armGroup.add(shoulder)

        const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.24), tealMat)
        upperArm.position.set(side * 0.04, -0.44, 0)
        upperArm.castShadow = true
        armGroup.add(upperArm)

        const jointCap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.08, 0.27, 16).rotateX(Math.PI / 2),
          new THREE.MeshStandardMaterial({ color: 0xf4f4f5 })
        )
        jointCap.position.set(side * 0.04, -0.32, 0)
        armGroup.add(jointCap)

        const forearm = makeExtrudedBox(0.22, 0.56, 0.22, 0.09, 0xf26d1d, 0.35)
        forearm.position.set(side * 0.04, -0.96, 0)
        armGroup.add(forearm)

        root.add(armGroup)
        registerPart(
          armGroup,
          new THREE.Vector3(side * 1.1, 0.55, 0.15),
          new THREE.Euler(0.15, 0, side * 0.35)
        )
        animatedJoints.push({
          obj: armGroup,
          axis: 'x',
          amp: 0.14,
          phase: side === 1 ? 0 : Math.PI,
          base: 0,
        })
      })

      // Legs (left & right)
      ;[-1, 1].forEach((side) => {
        const legGroup = new THREE.Group()
        legGroup.position.set(side * 0.42, 1.32, 0)

        const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.52, 0.32), blueMat)
        thigh.position.y = -0.22
        thigh.castShadow = true
        legGroup.add(thigh)

        const shin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 0.24), tealMat)
        shin.position.y = -0.74
        shin.castShadow = true
        legGroup.add(shin)

        const kneeCap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.085, 0.085, 0.27, 16).rotateX(Math.PI / 2),
          new THREE.MeshStandardMaterial({ color: 0xf4f4f5 })
        )
        kneeCap.position.y = -0.6
        legGroup.add(kneeCap)

        const boot = makeExtrudedBox(0.38, 0.24, 0.54, 0.1, 0xc8156b, 0.38)
        boot.position.set(0, -1.14, 0.08)
        legGroup.add(boot)

        root.add(legGroup)
        registerPart(
          legGroup,
          new THREE.Vector3(side * 0.65, -0.35, 0.4),
          new THREE.Euler(0.15, side * 0.2, 0)
        )
      })

      return root
    }

    const loadRobot = (type: HeroRobotType) => {
      robotAnchor.remove(currentRobotRoot)
      parts = []
      animatedJoints = []
      isExploded = false
      explodeProgress = 0

      if (type === 'crawler') {
        currentRobotRoot = buildCrawler()
        currentRobotRoot.rotation.y = -0.38
      } else if (type === 'arm') {
        currentRobotRoot = buildArm()
        currentRobotRoot.rotation.y = -0.25
      } else {
        currentRobotRoot = buildHumanoid()
        currentRobotRoot.rotation.y = -0.32
      }
      robotAnchor.add(currentRobotRoot)
    }

    buildRobotRef.current = loadRobot
    loadRobot(robotTypeRef.current)

    // Pointer interaction: drag to rotate, click to explode/reassemble
    let isDragging = false
    let dragDistance = 0
    let prevX = 0
    let prevY = 0
    let targetRotY = currentRobotRoot.rotation.y
    let targetRotX = 0

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true
      dragDistance = 0
      prevX = e.clientX
      prevY = e.clientY
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return
      const dx = e.clientX - prevX
      const dy = e.clientY - prevY
      dragDistance += Math.hypot(dx, dy)
      prevX = e.clientX
      prevY = e.clientY
      targetRotY += dx * 0.0085
      targetRotX = Math.max(-0.35, Math.min(0.45, targetRotX + dy * 0.0045))
    }

    const onPointerUp = () => {
      if (!isDragging) return
      isDragging = false
      if (dragDistance < 6) {
        isExploded = !isExploded
      }
    }

    const domEl = renderer.domElement
    domEl.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    const onResize = () => {
      if (!container) return
      const nw = container.clientWidth || 1440
      const nh = container.clientHeight || 820
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh)
      updateRobotOffset()
    }
    window.addEventListener('resize', onResize)

    let rafId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      // Smoothly interpolate robot rotation
      if (!isDragging) {
        targetRotY += 0.0012
      }
      currentRobotRoot.rotation.y += (targetRotY - currentRobotRoot.rotation.y) * 0.1
      currentRobotRoot.rotation.x += (targetRotX - currentRobotRoot.rotation.x) * 0.1

      // Smoothly interpolate explode state
      const targetExplode = isExploded ? 1 : 0
      explodeProgress += (targetExplode - explodeProgress) * 0.12

      parts.forEach((p) => {
        p.mesh.position.set(
          p.basePos.x + p.explodeVec.x * explodeProgress,
          p.basePos.y + p.explodeVec.y * explodeProgress,
          p.basePos.z + p.explodeVec.z * explodeProgress
        )
        p.mesh.rotation.set(
          p.baseRot.x + p.explodeRot.x * explodeProgress,
          p.baseRot.y + p.explodeRot.y * explodeProgress,
          p.baseRot.z + p.explodeRot.z * explodeProgress
        )
      })

      // Subtle idle joint motion when assembled
      if (explodeProgress < 0.1) {
        animatedJoints.forEach((j) => {
          j.obj.rotation[j.axis] = j.base + Math.sin(t * 2.1 + j.phase) * j.amp
        })
      }

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      domEl.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      renderer.dispose()
      unoTex.dispose()
      oledTex.dispose()
      if (domEl.parentNode === container) {
        container.removeChild(domEl)
      }
    }
  }, [])

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D robot preview"
    />
  )
}

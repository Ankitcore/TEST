import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { ProjectData } from '../../shared/workshopTypes'

export interface Workshop3DHandle {
  captureThumbnail: () => string | null
  resetCamera: () => void
}

interface Workshop3DCanvasProps {
  projectData: ProjectData
  selectedId: string | null
  onSelectObject: (id: string | null) => void
  showGrid: boolean
  showAxes: boolean
  isSimulating: boolean
  onTelemetry?: (info: { distanceCm: number; speedMps: number; colliding: boolean }) => void
}

export const Workshop3DCanvas = forwardRef<Workshop3DHandle, Workshop3DCanvasProps>(
  function Workshop3DCanvas(
    {
      projectData,
      selectedId,
      onSelectObject,
      showGrid,
      showAxes,
      isSimulating,
      onTelemetry,
    },
    ref
  ) {
    const mountRef = useRef<HTMLDivElement>(null)
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
    const sceneRef = useRef<THREE.Scene | null>(null)
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
    const controlsRef = useRef<OrbitControls | null>(null)
    const robotGroupRef = useRef<THREE.Group | null>(null)
    const obstacleRef = useRef<THREE.Mesh | null>(null)
    const gridRef = useRef<THREE.GridHelper | null>(null)
    const axesRef = useRef<THREE.Group | null>(null)

    const simStateRef = useRef({
      isSimulating,
      environment: projectData.simulation.environment,
      speed: projectData.simulation.speed,
      hasUltrasonic: projectData.electronics.some(
        (e) => e.catalogId === 'ultrasonic'
      ),
    })

    useEffect(() => {
      simStateRef.current = {
        isSimulating,
        environment: projectData.simulation.environment,
        speed: projectData.simulation.speed,
        hasUltrasonic: projectData.electronics.some(
          (e) => e.catalogId === 'ultrasonic'
        ),
      }
    }, [
      isSimulating,
      projectData.simulation.environment,
      projectData.simulation.speed,
      projectData.electronics,
    ])

    useImperativeHandle(ref, () => ({
      captureThumbnail: () => {
        if (!rendererRef.current || !sceneRef.current || !cameraRef.current) {
          return null
        }
        rendererRef.current.render(sceneRef.current, cameraRef.current)
        return rendererRef.current.domElement.toDataURL('image/webp', 0.78)
      },
      resetCamera: () => {
        if (!cameraRef.current || !controlsRef.current) return
        cameraRef.current.position.set(4.8, 4.4, 6.2)
        controlsRef.current.target.set(0, 0.7, 0)
        controlsRef.current.update()
      },
    }))

    // Initialize Three.js scene once
    useEffect(() => {
      const container = mountRef.current
      if (!container) return

      const w = container.clientWidth || 800
      const h = container.clientHeight || 560

      const scene = new THREE.Scene()
      scene.background = new THREE.Color('#ffffff')
      sceneRef.current = scene

      const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100)
      camera.position.set(4.8, 4.4, 6.2)
      cameraRef.current = camera

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
      })
      renderer.setSize(w, h)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      container.appendChild(renderer.domElement)
      rendererRef.current = renderer

      const controls = new OrbitControls(camera, renderer.domElement)
      controls.enableDamping = true
      controls.dampingFactor = 0.08
      controls.target.set(0, 0.7, 0)
      controls.maxPolarAngle = Math.PI / 2 - 0.04
      controlsRef.current = controls

      scene.add(new THREE.HemisphereLight(0xffffff, 0xdbe5df, 1.35))
      const dir = new THREE.DirectionalLight(0xffffff, 1.45)
      dir.position.set(5.5, 9, 5)
      dir.castShadow = true
      dir.shadow.mapSize.set(1024, 1024)
      scene.add(dir)

      const grid = new THREE.GridHelper(36, 48, 0xcfe8d6, 0xcfe8d6)
      ;(grid.material as THREE.Material).transparent = true
      ;(grid.material as THREE.Material).opacity = 0.9
      scene.add(grid)
      gridRef.current = grid

      const axes = new THREE.Group()
      axes.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-18, 0.004, 0),
            new THREE.Vector3(18, 0.004, 0),
          ]),
          new THREE.LineBasicMaterial({ color: 0x2fb36b })
        ),
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0.004, -18),
            new THREE.Vector3(0, 0.004, 18),
          ]),
          new THREE.LineBasicMaterial({ color: 0x29abe2 })
        )
      )
      scene.add(axes)
      axesRef.current = axes

      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(36, 36),
        new THREE.ShadowMaterial({ opacity: 0.14 })
      )
      shadowPlane.rotation.x = -Math.PI / 2
      shadowPlane.position.y = 0.002
      shadowPlane.receiveShadow = true
      scene.add(shadowPlane)

      const robotGroup = new THREE.Group()
      scene.add(robotGroup)
      robotGroupRef.current = robotGroup

      // Simulation obstacle wall
      const obstacle = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.95, 1.8),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 })
      )
      obstacle.position.set(3.4, 0.475, 0)
      obstacle.castShadow = true
      obstacle.visible = false
      scene.add(obstacle)
      obstacleRef.current = obstacle

      // Raycaster selection
      const raycaster = new THREE.Raycaster()
      const pointer = new THREE.Vector2()
      let downX = 0
      let downY = 0

      const onPointerDown = (e: PointerEvent) => {
        downX = e.clientX
        downY = e.clientY
      }
      const onPointerUp = (e: PointerEvent) => {
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return
        const rect = renderer.domElement.getBoundingClientRect()
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
        raycaster.setFromCamera(pointer, camera)
        const hits = raycaster.intersectObjects(robotGroup.children, true)
        const hitWithId = hits.find((h) => h.object.userData?.selectableId)
        onSelectObject(
          hitWithId ? (hitWithId.object.userData.selectableId as string) : null
        )
      }

      renderer.domElement.addEventListener('pointerdown', onPointerDown)
      renderer.domElement.addEventListener('pointerup', onPointerUp)

      const onResize = () => {
        if (!container) return
        const nw = container.clientWidth || 800
        const nh = container.clientHeight || 560
        camera.aspect = nw / nh
        camera.updateProjectionMatrix()
        renderer.setSize(nw, nh)
      }
      window.addEventListener('resize', onResize)

      let raf = 0
      let robotX = 0
      let robotDir = 1
      let floatY = 0
      const clock = new THREE.Clock()

      const animate = () => {
        raf = requestAnimationFrame(animate)
        const dt = Math.min(clock.getDelta(), 0.05)
        const t = clock.elapsedTime
        const sim = simStateRef.current

        if (obstacleRef.current) {
          obstacleRef.current.visible = sim.isSimulating
        }

        if (sim.isSimulating) {
          const gravFactor =
            sim.environment === 'earth'
              ? 1
              : sim.environment === 'mars'
              ? 0.65
              : sim.environment === 'moon'
              ? 0.45
              : 0.15

          if (sim.environment === 'zerog') {
            floatY = 0.4 + Math.sin(t * 1.4) * 0.25
            robotGroup.rotation.z = Math.sin(t * 0.9) * 0.08
          } else {
            floatY = Math.abs(Math.sin(t * 5 * gravFactor)) * 0.08 * (1.2 - gravFactor * 0.6)
            robotGroup.rotation.z = 0
          }

          robotX += robotDir * dt * 0.9 * sim.speed
          const distCm = Math.max(8, Math.round((3.1 - robotX) * 55))
          const colliding = distCm <= 22

          if (colliding || robotX > 2.4) {
            robotDir = -1
          } else if (robotX < -1.8) {
            robotDir = 1
          }

          robotGroup.position.set(robotX, floatY, 0)
          robotGroup.rotation.y = robotDir > 0 ? 0 : Math.PI

          // Spin wheels
          robotGroup.traverse((obj) => {
            if (obj.userData?.isWheel) {
              obj.rotation.z -= 0.08 * sim.speed
            }
          })

          if (onTelemetry) {
            onTelemetry({
              distanceCm: sim.hasUltrasonic ? distCm : 0,
              speedMps: Number((0.45 * sim.speed).toFixed(2)),
              colliding,
            })
          }
        } else {
          robotX = 0
          robotDir = 1
          floatY = 0
          robotGroup.position.set(0, 0, 0)
          robotGroup.rotation.set(0, 0, 0)
        }

        controls.update()
        renderer.render(scene, camera)
      }
      animate()

      return () => {
        cancelAnimationFrame(raf)
        window.removeEventListener('resize', onResize)
        renderer.domElement.removeEventListener('pointerdown', onPointerDown)
        renderer.domElement.removeEventListener('pointerup', onPointerUp)
        controls.dispose()
        renderer.dispose()
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement)
        }
      }
    }, [onSelectObject, onTelemetry])

    // Sync grid & axes visibility
    useEffect(() => {
      if (gridRef.current) gridRef.current.visible = showGrid
      if (axesRef.current) axesRef.current.visible = showAxes
    }, [showGrid, showAxes])

    // Rebuild meshes whenever projectData or selectedId changes
    useEffect(() => {
      const group = robotGroupRef.current
      if (!group) return

      while (group.children.length > 0) {
        group.remove(group.children[0])
      }

      // 1. CAD Parts
      for (const part of projectData.parts) {
        const [w, h, d] = part.dims
        let geo: THREE.BufferGeometry
        if (part.kind === 'cylinder') {
          geo = new THREE.CylinderGeometry(w / 2, w / 2, h, 24)
        } else if (part.kind === 'wheel') {
          geo = new THREE.CylinderGeometry(w / 2, w / 2, d, 24)
          geo.rotateX(Math.PI / 2)
        } else if (part.kind === 'prism') {
          geo = new THREE.ConeGeometry(w / 2, h, 4)
        } else {
          geo = new THREE.BoxGeometry(w, h, d)
        }

        const isSelected = selectedId === part.id
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(part.color),
          roughness: 0.4,
          emissive: isSelected ? new THREE.Color('#ff6b35') : new THREE.Color('#000000'),
          emissiveIntensity: isSelected ? 0.25 : 0,
        })
        const mesh = new THREE.Mesh(geo, mat)
        mesh.position.set(part.pos[0], part.pos[1], part.pos[2])
        mesh.rotation.set(part.rot[0], part.rot[1], part.rot[2])
        mesh.castShadow = true
        mesh.receiveShadow = true
        mesh.userData = {
          selectableId: part.id,
          isWheel: part.kind === 'wheel',
        }

        if (isSelected) {
          const edges = new THREE.LineSegments(
            new THREE.EdgesGeometry(geo),
            new THREE.LineBasicMaterial({ color: 0xff6b35 })
          )
          mesh.add(edges)
        }

        group.add(mesh)
      }

      // 2. Electronic Components
      const compPosMap = new Map<string, THREE.Vector3>()
      for (const comp of projectData.electronics) {
        const compColor =
          comp.category === 'mcu'
            ? 0x0967c7
            : comp.category === 'sensor'
            ? 0x1359d1
            : comp.category === 'actuator'
            ? 0xf5c518
            : comp.category === 'display'
            ? 0x0f8a8a
            : 0x16191d

        const size: [number, number, number] =
          comp.category === 'mcu'
            ? [1.05, 0.1, 0.78]
            : comp.category === 'sensor'
            ? [0.22, 0.34, 0.72]
            : [0.42, 0.24, 0.34]

        const isSelected = selectedId === comp.id
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(...size),
          new THREE.MeshStandardMaterial({
            color: compColor,
            roughness: 0.4,
            emissive: isSelected ? new THREE.Color('#ff6b35') : new THREE.Color('#000000'),
            emissiveIntensity: isSelected ? 0.3 : 0,
          })
        )
        mesh.position.set(comp.pos[0], comp.pos[1], comp.pos[2])
        mesh.castShadow = true
        mesh.userData = { selectableId: comp.id }
        group.add(mesh)
        compPosMap.set(comp.id, mesh.position.clone())
      }

      // 3. 3D Wire Connections
      for (const wire of projectData.wires) {
        const p1 = compPosMap.get(wire.fromComponentId)
        const p2 = compPosMap.get(wire.toComponentId)
        if (!p1 || !p2) continue
        const mid = p1.clone().lerp(p2, 0.5)
        mid.y += 0.45
        const curve = new THREE.CatmullRomCurve3([p1, mid, p2])
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 16, 0.022, 8, false),
          new THREE.MeshStandardMaterial({ color: wire.color, roughness: 0.45 })
        )
        group.add(tube)
      }
    }, [projectData, selectedId])

    return (
      <div
        ref={mountRef}
        className="h-full w-full min-h-[420px] cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D Robotics CAD Viewport"
      />
    )
  }
)

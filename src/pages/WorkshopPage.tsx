import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Save,
  Undo2,
  Redo2,
  Copy,
  Trash2,
  Scissors,
  Layers,
  ArrowUpFromLine,
  Grid3X3,
  Axis3D,
  Play,
  Square,
  Download,
  History,
  RotateCcw,
  Plus,
  Cpu,
  Code2,
  Box,
  ArrowLeft,
  Check,
  AlertCircle,
  Cable,
} from 'lucide-react'
import { useAccount } from '../context/useAccount'
import {
  apiRequest,
  type ProjectVersionRecord,
  type RobotProjectRecord,
} from '../lib/api'
import {
  ELECTRONICS_CATALOG,
  generateCppFromBlocks,
  type CadPart,
  type CadPartKind,
  type CodeBlock,
  type EnvironmentId,
  type ProjectData,
} from '../shared/workshopTypes'
import {
  exportArduinoIno,
  exportModelStl,
  exportProjectJson,
  exportProjectZip,
} from '../lib/exportProject'
import {
  Workshop3DCanvas,
  type Workshop3DHandle,
} from '../components/workshop/Workshop3DCanvas'

const ENV_META: Record<
  EnvironmentId,
  { label: string; gravity: string }
> = {
  earth: { label: 'Earth', gravity: '9.81 m/s²' },
  moon: { label: 'Moon', gravity: '1.62 m/s²' },
  mars: { label: 'Mars', gravity: '3.71 m/s²' },
  zerog: { label: 'Zero-G', gravity: '0.00 m/s²' },
}

export function WorkshopPage() {
  const { user, routeParam, navigate } = useAccount()
  const canvasRef = useRef<Workshop3DHandle>(null)

  const [project, setProject] = useState<RobotProjectRecord | null>(null)
  const [versions, setVersions] = useState<ProjectVersionRecord[]>([])
  const [projectName, setProjectName] = useState('Untitled Robot')
  const [data, setData] = useState<ProjectData | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  // Undo / redo stacks
  const [undoStack, setUndoStack] = useState<ProjectData[]>([])
  const [redoStack, setRedoStack] = useState<ProjectData[]>([])

  // Workspace UI state
  const [dock, setDock] = useState<'cad' | 'elec' | 'code' | 'sim'>('cad')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showGrid, setShowGrid] = useState(true)
  const [showAxes, setShowAxes] = useState(true)
  const [isSimulating, setIsSimulating] = useState(false)
  const [telemetry, setTelemetry] = useState({
    distanceCm: 140,
    speedMps: 0,
    colliding: false,
  })
  const [codeError, setCodeError] = useState<string | null>(null)

  // Save & panels
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null)
  const [versionsOpen, setVersionsOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)

  // Wiring creator state
  const [wireFromComp, setWireFromComp] = useState('')
  const [wireFromPin, setWireFromPin] = useState('')
  const [wireToComp, setWireToComp] = useState('')
  const [wireToPin, setWireToPin] = useState('')
  const [wireKind, setWireKind] = useState<'power' | 'gnd' | 'signal'>('signal')

  const dirtyRef = useRef(false)

  // Load requested project or most recent / create first project
  useEffect(() => {
    if (!user) return
    let active = true
    async function init() {
      setLoading(true)
      setLoadError('')
      try {
        let targetId = routeParam
        if (!targetId) {
          const list = await apiRequest<{ projects: RobotProjectRecord[] }>(
            '/api/projects?sort=recent'
          )
          if (list.projects.length > 0) {
            targetId = list.projects[0].id
          } else {
            const created = await apiRequest<{ project: RobotProjectRecord }>(
              '/api/projects',
              {
                method: 'POST',
                body: JSON.stringify({
                  projectName: 'My First Robot',
                  template: 'crawler',
                }),
              }
            )
            targetId = created.project.id
          }
        }
        const detail = await apiRequest<{
          project: RobotProjectRecord
          versions: ProjectVersionRecord[]
        }>(`/api/projects/${targetId}`)

        if (!active) return
        setProject(detail.project)
        setProjectName(detail.project.projectName)
        setData(detail.project.projectData)
        setVersions(detail.versions)
        setLastSavedAt(detail.project.updatedAt)
        dirtyRef.current = false
      } catch (err) {
        if (!active) return
        setLoadError(
          err instanceof Error ? err.message : 'Unable to load project.'
        )
      } finally {
        if (active) setLoading(false)
      }
    }
    init()
    return () => {
      active = false
    }
  }, [user, routeParam])

  const commitData = useCallback(
    (updater: (prev: ProjectData) => ProjectData) => {
      setData((prev) => {
        if (!prev) return prev
        const next = updater(prev)
        setUndoStack((u) => [...u.slice(-19), prev])
        setRedoStack([])
        dirtyRef.current = true
        return next
      })
    },
    []
  )

  const persistSave = useCallback(
    async (createVersion = false) => {
      if (!project || !data) return
      setSaveState('saving')
      try {
        const thumb = createVersion
          ? canvasRef.current?.captureThumbnail()
          : undefined
        const res = await apiRequest<{
          project: RobotProjectRecord
          versions: ProjectVersionRecord[]
        }>(`/api/projects/${project.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            projectName,
            projectData: data,
            thumbnailDataUrl: thumb || undefined,
            createVersion,
          }),
        })
        setProject(res.project)
        setVersions(res.versions)
        setLastSavedAt(res.project.updatedAt)
        dirtyRef.current = false
        setSaveState('saved')
      } catch {
        setSaveState('idle')
      }
    },
    [project, data, projectName]
  )

  // Debounced auto-save every 2.5s when dirty
  useEffect(() => {
    if (!project || !data) return
    const timer = setInterval(() => {
      if (dirtyRef.current) {
        persistSave(false)
      }
    }, 2500)
    return () => clearInterval(timer)
  }, [project, data, persistSave])

  const handleUndo = () => {
    if (undoStack.length === 0 || !data) return
    const prev = undoStack[undoStack.length - 1]
    setUndoStack((u) => u.slice(0, -1))
    setRedoStack((r) => [...r, data])
    setData(prev)
    dirtyRef.current = true
  }

  const handleRedo = () => {
    if (redoStack.length === 0 || !data) return
    const next = redoStack[redoStack.length - 1]
    setRedoStack((r) => r.slice(0, -1))
    setUndoStack((u) => [...u, data])
    setData(next)
    dirtyRef.current = true
  }

  // CAD Actions
  const addCadPart = (kind: CadPartKind) => {
    const id = `p-${Date.now()}`
    const newPart: CadPart = {
      id,
      name: `${kind.charAt(0).toUpperCase() + kind.slice(1)}`,
      kind,
      color:
        kind === 'wheel'
          ? '#16191d'
          : kind === 'leg'
          ? '#2453d6'
          : kind === 'cylinder'
          ? '#0f8a8a'
          : '#ff6b35',
      pos: [0, 1.2, 0],
      rot: [0, 0, 0],
      dims:
        kind === 'wheel'
          ? [0.9, 0.9, 0.24]
          : kind === 'leg'
          ? [0.18, 0.75, 0.18]
          : [0.8, 0.4, 0.6],
    }
    commitData((prev) => ({ ...prev, parts: [...prev.parts, newPart] }))
    setSelectedId(id)
  }

  const selectedPart = data?.parts.find((p) => p.id === selectedId) ?? null

  const updateSelectedPart = (patch: Partial<CadPart>) => {
    if (!selectedPart) return
    commitData((prev) => ({
      ...prev,
      parts: prev.parts.map((p) =>
        p.id === selectedPart.id ? { ...p, ...patch } : p
      ),
    }))
  }

  const handleExtrude = () => {
    if (!selectedPart) return
    updateSelectedPart({
      dims: [
        selectedPart.dims[0],
        Number((selectedPart.dims[1] + 0.2).toFixed(2)),
        selectedPart.dims[2],
      ],
    })
  }

  const handleSlice = () => {
    if (!selectedPart) return
    const halfW = Number((selectedPart.dims[0] / 2).toFixed(2))
    if (halfW < 0.15) return
    const left: CadPart = {
      ...selectedPart,
      name: `${selectedPart.name} A`,
      pos: [selectedPart.pos[0] - halfW / 2 - 0.05, selectedPart.pos[1], selectedPart.pos[2]],
      dims: [halfW, selectedPart.dims[1], selectedPart.dims[2]],
    }
    const right: CadPart = {
      ...selectedPart,
      id: `p-${Date.now()}`,
      name: `${selectedPart.name} B`,
      pos: [selectedPart.pos[0] + halfW / 2 + 0.05, selectedPart.pos[1], selectedPart.pos[2]],
      dims: [halfW, selectedPart.dims[1], selectedPart.dims[2]],
    }
    commitData((prev) => ({
      ...prev,
      parts: prev.parts.flatMap((p) =>
        p.id === selectedPart.id ? [left, right] : [p]
      ),
    }))
    setSelectedId(right.id)
  }

  const handleCombine = () => {
    if (!selectedPart || !data || data.parts.length < 2) return
    const other = data.parts.find((p) => p.id !== selectedPart.id)
    if (!other) return
    const merged: CadPart = {
      ...selectedPart,
      name: `${selectedPart.name} + ${other.name}`,
      dims: [
        Number(Math.min(3.5, selectedPart.dims[0] + other.dims[0] * 0.4).toFixed(2)),
        Number(Math.max(selectedPart.dims[1], other.dims[1]).toFixed(2)),
        Number(Math.max(selectedPart.dims[2], other.dims[2]).toFixed(2)),
      ],
    }
    commitData((prev) => ({
      ...prev,
      parts: prev.parts
        .filter((p) => p.id !== other.id)
        .map((p) => (p.id === selectedPart.id ? merged : p)),
    }))
  }

  const handleDuplicateSelected = () => {
    if (!selectedPart) return
    const copy: CadPart = {
      ...selectedPart,
      id: `p-${Date.now()}`,
      name: `${selectedPart.name} Copy`,
      pos: [selectedPart.pos[0] + 0.3, selectedPart.pos[1] + 0.2, selectedPart.pos[2]],
    }
    commitData((prev) => ({ ...prev, parts: [...prev.parts, copy] }))
    setSelectedId(copy.id)
  }

  const handleDeleteSelected = () => {
    if (!selectedId || !data) return
    commitData((prev) => ({
      ...prev,
      parts: prev.parts.filter((p) => p.id !== selectedId),
      electronics: prev.electronics.filter((e) => e.id !== selectedId),
      wires: prev.wires.filter(
        (w) => w.fromComponentId !== selectedId && w.toComponentId !== selectedId
      ),
    }))
    setSelectedId(null)
  }

  const handlePlaceElectronic = (catalogId: string) => {
    const item = ELECTRONICS_CATALOG.find((c) => c.catalogId === catalogId)
    if (!item) return
    const id = `e-${Date.now()}`
    commitData((prev) => ({
      ...prev,
      electronics: [
        ...prev.electronics,
        {
          id,
          catalogId: item.catalogId,
          name: item.name,
          category: item.category,
          pos: [
            item.defaultPos[0] + (prev.electronics.length % 3) * 0.12,
            item.defaultPos[1],
            item.defaultPos[2],
          ],
          pins: item.pins,
        },
      ],
    }))
    setSelectedId(id)
  }

  const handleAddWire = () => {
    if (!wireFromComp || !wireFromPin || !wireToComp || !wireToPin) return
    const color =
      wireKind === 'power'
        ? '#ef4444'
        : wireKind === 'gnd'
        ? '#141a17'
        : '#ff6b35'
    commitData((prev) => ({
      ...prev,
      wires: [
        ...prev.wires,
        {
          id: `w-${Date.now()}`,
          fromComponentId: wireFromComp,
          fromPin: wireFromPin,
          toComponentId: wireToComp,
          toPin: wireToPin,
          color,
          kind: wireKind,
        },
      ],
    }))
  }

  const handleAddBlock = (kind: CodeBlock['kind']) => {
    if (!data) return
    const nextBlock: CodeBlock = {
      id: `b-${Date.now()}`,
      kind,
      param: kind === 'if_ultrasonic_lt' ? 20 : kind === 'set_servo' ? 90 : 500,
      pin: 9,
    }
    const nextBlocks = [...data.blocks, nextBlock]
    commitData((prev) => ({
      ...prev,
      blocks: nextBlocks,
      codeCpp: generateCppFromBlocks(nextBlocks),
    }))
  }

  const handleRunSimulation = () => {
    if (!data) return
    if (isSimulating) {
      setIsSimulating(false)
      setCodeError(null)
      return
    }
    // Validate sketch & electronics
    const opens = (data.codeCpp.match(/\{/g) || []).length
    const closes = (data.codeCpp.match(/\}/g) || []).length
    if (opens !== closes) {
      setCodeError('Syntax error: unmatched { } braces in Arduino sketch.')
      return
    }
    if (
      data.codeCpp.includes('NewPing') &&
      !data.electronics.some((e) => e.catalogId === 'ultrasonic')
    ) {
      setCodeError(
        'Hardware warning: sketch references NewPing sonar, but no Ultrasonic Sensor is placed on the robot.'
      )
      return
    }
    setCodeError(null)
    setIsSimulating(true)
  }

  const handleRestoreVersion = async (versionId: string) => {
    if (!project) return
    const res = await apiRequest<{ project: RobotProjectRecord }>(
      `/api/projects/${project.id}/restore/${versionId}`,
      { method: 'POST' }
    )
    setProject(res.project)
    setData(res.project.projectData)
    setVersionsOpen(false)
    setSaveState('saved')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-wb-bench flex items-center justify-center font-brand text-wb-ink">
        Loading 3D Robotics Workshop…
      </div>
    )
  }

  if (loadError || !project || !data) {
    return (
      <div className="min-h-screen bg-wb-bench flex flex-col items-center justify-center p-6 text-center">
        <div className="wb-panel max-w-md p-8">
          <AlertCircle className="h-10 w-10 text-[#E5484D] mx-auto" />
          <h1 className="mt-3 font-brand text-[22px] font-bold">
            Unable to open project
          </h1>
          <p className="mt-2 text-[14px] text-wb-ink-2">
            {loadError || 'Project could not be found.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="wb-btn wb-btn-primary mt-5 h-11 px-5 text-[14px]"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  const wireFromObj = data.electronics.find((e) => e.id === wireFromComp)
  const wireToObj = data.electronics.find((e) => e.id === wireToComp)

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-white text-wb-ink">
      {/* Top Workshop Toolbar */}
      <header className="flex h-[60px] shrink-0 items-center justify-between border-b border-wb-line bg-white px-3 sm:px-5">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center gap-1.5 rounded-full bg-wb-orange px-3 py-1.5 text-[12.5px] font-bold text-white hover:bg-[#ff7a49] cursor-pointer shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>

          <input
            type="text"
            aria-label="Project name"
            value={projectName}
            onChange={(e) => {
              setProjectName(e.target.value)
              dirtyRef.current = true
            }}
            className="w-36 sm:w-52 truncate rounded-lg border border-transparent px-2 py-1 font-brand text-[14px] font-bold text-wb-ink hover:border-wb-line focus:border-wb-orange focus:outline-none"
          />

          <button
            type="button"
            onClick={() => persistSave(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#22A653] px-3 py-1.5 text-[12.5px] font-bold text-white hover:bg-[#1d9047] cursor-pointer shrink-0"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save</span>
          </button>

          <span className="hidden md:inline-flex items-center gap-1 text-[12px] text-wb-ink-3">
            {saveState === 'saving' ? (
              'Saving…'
            ) : (
              <>
                <Check className="h-3.5 w-3.5 text-[#22A653]" />
                <span>
                  {lastSavedAt
                    ? `Saved ${new Date(lastSavedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`
                    : 'Saved'}
                </span>
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            title="Undo"
            className="rounded-lg border border-wb-line p-2 text-wb-ink-2 hover:bg-wb-bench disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            title="Redo"
            className="rounded-lg border border-wb-line p-2 text-wb-ink-2 hover:bg-wb-bench disabled:opacity-40 cursor-pointer"
          >
            <Redo2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setVersionsOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-wb-line px-3 py-1.5 text-[12.5px] font-semibold text-wb-ink-2 hover:bg-wb-bench cursor-pointer"
          >
            <History className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Versions ({versions.length})</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setExportOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-wb-line bg-wb-bench px-3 py-1.5 text-[12.5px] font-semibold text-wb-ink hover:bg-wb-line/60 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>

            {exportOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-wb-line bg-white p-1.5 shadow-xl z-50">
                <button
                  type="button"
                  onClick={() => {
                    exportProjectJson(projectName, data)
                    setExportOpen(false)
                  }}
                  className="w-full rounded-xl px-3 py-2 text-left text-[13px] font-medium hover:bg-wb-bench cursor-pointer"
                >
                  Project JSON (.json)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportModelStl(projectName, data.parts)
                    setExportOpen(false)
                  }}
                  className="w-full rounded-xl px-3 py-2 text-left text-[13px] font-medium hover:bg-wb-bench cursor-pointer"
                >
                  3D Model STL (.stl)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportArduinoIno(projectName, data.codeCpp)
                    setExportOpen(false)
                  }}
                  className="w-full rounded-xl px-3 py-2 text-left text-[13px] font-medium hover:bg-wb-bench cursor-pointer"
                >
                  Arduino C++ Source (.ino)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportProjectZip(projectName, data)
                    setExportOpen(false)
                  }}
                  className="w-full rounded-xl px-3 py-2 text-left text-[13px] font-semibold text-wb-orange hover:bg-wb-bench cursor-pointer"
                >
                  Complete Bundle (.zip)
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleRunSimulation}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12.5px] font-bold text-white cursor-pointer ${
              isSimulating
                ? 'bg-[#D13B41] hover:bg-[#b82e33]'
                : 'bg-[#177A3C] hover:bg-[#1f8f48]'
            }`}
          >
            {isSimulating ? (
              <>
                <Square className="h-3 w-3 fill-white" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3 fill-white" />
                <span>Run</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Left Tool Sidebar */}
        <aside className="w-[330px] sm:w-[360px] shrink-0 border-r border-wb-line bg-wb-bench/40 overflow-y-auto p-4 space-y-4">
          {dock === 'cad' && (
            <>
              <div>
                <p className="font-key text-[10.5px] font-bold uppercase tracking-wider text-wb-ink-3">
                  ADD 3D SHAPE
                </p>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { kind: 'box', label: '+ Box' },
                      { kind: 'cylinder', label: '+ Cylinder' },
                      { kind: 'wheel', label: '+ Wheel' },
                      { kind: 'leg', label: '+ Leg' },
                      { kind: 'prism', label: '+ Prism' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.kind}
                      type="button"
                      onClick={() => addCadPart(item.kind)}
                      className="rounded-xl border border-wb-line bg-white py-2 text-[12px] font-semibold hover:border-wb-orange cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-key text-[10.5px] font-bold uppercase tracking-wider text-wb-ink-3">
                  CAD OPERATIONS
                </p>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    disabled={!selectedPart}
                    onClick={handleExtrude}
                    className="flex flex-col items-center rounded-xl border border-wb-line bg-white py-2 text-[11px] font-semibold disabled:opacity-40 hover:border-wb-orange cursor-pointer"
                  >
                    <ArrowUpFromLine className="h-3.5 w-3.5 mb-1" />
                    <span>Extrude</span>
                  </button>
                  <button
                    type="button"
                    disabled={!selectedPart}
                    onClick={handleSlice}
                    className="flex flex-col items-center rounded-xl border border-wb-line bg-white py-2 text-[11px] font-semibold disabled:opacity-40 hover:border-wb-orange cursor-pointer"
                  >
                    <Scissors className="h-3.5 w-3.5 mb-1" />
                    <span>Slice</span>
                  </button>
                  <button
                    type="button"
                    disabled={!selectedPart || data.parts.length < 2}
                    onClick={handleCombine}
                    className="flex flex-col items-center rounded-xl border border-wb-line bg-white py-2 text-[11px] font-semibold disabled:opacity-40 hover:border-wb-orange cursor-pointer"
                  >
                    <Layers className="h-3.5 w-3.5 mb-1" />
                    <span>Combine</span>
                  </button>
                  <button
                    type="button"
                    disabled={!selectedPart}
                    onClick={handleDuplicateSelected}
                    className="flex flex-col items-center rounded-xl border border-wb-line bg-white py-2 text-[11px] font-semibold disabled:opacity-40 hover:border-wb-orange cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5 mb-1" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    disabled={!selectedId}
                    onClick={handleDeleteSelected}
                    className="flex flex-col items-center rounded-xl border border-wb-line bg-white py-2 text-[11px] font-semibold text-[#B91C1C] disabled:opacity-40 hover:border-[#FCA5A5] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5 mb-1" />
                    <span>Delete</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => canvasRef.current?.resetCamera()}
                    className="flex flex-col items-center rounded-xl border border-wb-line bg-white py-2 text-[11px] font-semibold hover:border-wb-orange cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5 mb-1" />
                    <span>Fit View</span>
                  </button>
                </div>
              </div>

              {selectedPart ? (
                <div className="rounded-2xl border border-wb-line bg-white p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[13.5px]">
                      {selectedPart.name}
                    </span>
                    <span className="font-key text-[10.5px] text-wb-ink-3">
                      {Math.round(selectedPart.dims[0] * 50)} ×{' '}
                      {Math.round(selectedPart.dims[1] * 50)} ×{' '}
                      {Math.round(selectedPart.dims[2] * 50)} mm
                    </span>
                  </div>

                  <div>
                    <p className="font-key text-[10px] text-wb-ink-3 mb-1">
                      POSITION (X / Y / Z)
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['X', 'Y', 'Z'] as const).map((axis, idx) => (
                        <label key={axis} className="text-[11px]">
                          <span className="font-key text-wb-ink-3">{axis}</span>
                          <input
                            type="number"
                            step="0.1"
                            value={selectedPart.pos[idx]}
                            onChange={(e) => {
                              const next = [...selectedPart.pos] as [
                                number,
                                number,
                                number,
                              ]
                              next[idx] = Number(e.target.value)
                              updateSelectedPart({ pos: next })
                            }}
                            className="mt-0.5 w-full rounded-lg border border-wb-line px-2 py-1 font-key text-[11.5px]"
                          />
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="font-key text-[10px] text-wb-ink-3 mb-1">
                      SCALE / SIZE (W / H / D)
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['W', 'H', 'D'] as const).map((axis, idx) => (
                        <label key={axis} className="text-[11px]">
                          <span className="font-key text-wb-ink-3">{axis}</span>
                          <input
                            type="number"
                            step="0.1"
                            min="0.1"
                            value={selectedPart.dims[idx]}
                            onChange={(e) => {
                              const next = [...selectedPart.dims] as [
                                number,
                                number,
                                number,
                              ]
                              next[idx] = Math.max(0.1, Number(e.target.value))
                              updateSelectedPart({ dims: next })
                            }}
                            className="mt-0.5 w-full rounded-lg border border-wb-line px-2 py-1 font-key text-[11.5px]"
                          />
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="font-key text-[10px] text-wb-ink-3 mb-1">
                      ROTATE Y (rad)
                    </p>
                    <input
                      type="range"
                      min="-3.14"
                      max="3.14"
                      step="0.05"
                      value={selectedPart.rot[1]}
                      onChange={(e) =>
                        updateSelectedPart({
                          rot: [
                            selectedPart.rot[0],
                            Number(e.target.value),
                            selectedPart.rot[2],
                          ],
                        })
                      }
                      className="w-full accent-wb-orange"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-wb-line bg-white/70 p-3.5 text-[12.5px] text-wb-ink-3">
                  Click any 3D part in the viewport to move, rotate, scale,
                  extrude, or slice it.
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowGrid((g) => !g)}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[12px] font-semibold cursor-pointer ${
                    showGrid
                      ? 'border-wb-orange bg-wb-orange text-white'
                      : 'border-wb-line bg-white text-wb-ink-2'
                  }`}
                >
                  <Grid3X3 className="h-3.5 w-3.5" />
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAxes((a) => !a)}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[12px] font-semibold cursor-pointer ${
                    showAxes
                      ? 'border-wb-orange bg-wb-orange text-white'
                      : 'border-wb-line bg-white text-wb-ink-2'
                  }`}
                >
                  <Axis3D className="h-3.5 w-3.5" />
                  <span>Axes</span>
                </button>
              </div>
            </>
          )}

          {dock === 'elec' && (
            <>
              <div>
                <p className="font-key text-[10.5px] font-bold uppercase tracking-wider text-wb-ink-3">
                  PLACE COMPONENT
                </p>
                <div className="mt-2 max-h-[210px] space-y-1.5 overflow-y-auto pr-1">
                  {ELECTRONICS_CATALOG.map((item) => (
                    <div
                      key={item.catalogId}
                      className="flex items-center justify-between rounded-xl border border-wb-line bg-white px-3 py-2"
                    >
                      <div>
                        <p className="text-[12.5px] font-bold">{item.name}</p>
                        <p className="text-[10.5px] text-wb-ink-3">
                          {item.subtitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handlePlaceElectronic(item.catalogId)}
                        className="inline-flex items-center gap-1 rounded-lg bg-wb-bench px-2.5 py-1 text-[11.5px] font-bold text-wb-ink hover:bg-wb-orange hover:text-white cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Add</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-wb-line bg-white p-3.5 space-y-2.5">
                <p className="inline-flex items-center gap-1.5 font-key text-[10.5px] font-bold uppercase tracking-wider text-wb-ink">
                  <Cable className="h-3.5 w-3.5 text-wb-orange" />
                  <span>Create Wire Connection</span>
                </p>

                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={wireFromComp}
                    onChange={(e) => {
                      setWireFromComp(e.target.value)
                      const c = data.electronics.find((x) => x.id === e.target.value)
                      setWireFromPin(c?.pins[0] ?? '')
                    }}
                    className="rounded-lg border border-wb-line px-2 py-1.5 text-[11.5px]"
                  >
                    <option value="">From part…</option>
                    {data.electronics.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={wireFromPin}
                    onChange={(e) => setWireFromPin(e.target.value)}
                    className="rounded-lg border border-wb-line px-2 py-1.5 text-[11.5px]"
                  >
                    <option value="">Pin…</option>
                    {wireFromObj?.pins.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>

                  <select
                    value={wireToComp}
                    onChange={(e) => {
                      setWireToComp(e.target.value)
                      const c = data.electronics.find((x) => x.id === e.target.value)
                      setWireToPin(c?.pins[0] ?? '')
                    }}
                    className="rounded-lg border border-wb-line px-2 py-1.5 text-[11.5px]"
                  >
                    <option value="">To part…</option>
                    {data.electronics.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={wireToPin}
                    onChange={(e) => setWireToPin(e.target.value)}
                    className="rounded-lg border border-wb-line px-2 py-1.5 text-[11.5px]"
                  >
                    <option value="">Pin…</option>
                    {wireToObj?.pins.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <select
                    value={wireKind}
                    onChange={(e) =>
                      setWireKind(e.target.value as 'power' | 'gnd' | 'signal')
                    }
                    className="rounded-lg border border-wb-line px-2 py-1.5 text-[11.5px]"
                  >
                    <option value="signal">Signal</option>
                    <option value="power">Power</option>
                    <option value="gnd">GND</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddWire}
                    className="flex-1 rounded-lg bg-wb-orange py-1.5 text-[12px] font-bold text-white hover:bg-[#ff7a49] cursor-pointer"
                  >
                    Connect Wire
                  </button>
                </div>

                {data.wires.length > 0 && (
                  <div className="pt-2 border-t border-wb-line space-y-1 max-h-[110px] overflow-y-auto">
                    {data.wires.map((w) => {
                      const f = data.electronics.find((e) => e.id === w.fromComponentId)
                      const t = data.electronics.find((e) => e.id === w.toComponentId)
                      return (
                        <div
                          key={w.id}
                          className="flex items-center justify-between text-[11px] font-key"
                        >
                          <span className="truncate">
                            {f?.name ?? '?'}.{w.fromPin} → {t?.name ?? '?'}.{w.toPin}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              commitData((prev) => ({
                                ...prev,
                                wires: prev.wires.filter((x) => x.id !== w.id),
                              }))
                            }
                            className="text-[#B91C1C] ml-2 cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {dock === 'code' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 rounded-xl bg-white p-1 border border-wb-line text-[12px] font-semibold">
                <button
                  type="button"
                  onClick={() =>
                    commitData((prev) => ({ ...prev, codeMode: 'blocks' }))
                  }
                  className={`rounded-lg py-1.5 cursor-pointer ${
                    data.codeMode === 'blocks'
                      ? 'bg-wb-orange text-white'
                      : 'text-wb-ink-2'
                  }`}
                >
                  Block Coding
                </button>
                <button
                  type="button"
                  onClick={() =>
                    commitData((prev) => ({ ...prev, codeMode: 'cpp' }))
                  }
                  className={`rounded-lg py-1.5 cursor-pointer ${
                    data.codeMode === 'cpp'
                      ? 'bg-wb-orange text-white'
                      : 'text-wb-ink-2'
                  }`}
                >
                  C++ Coding
                </button>
              </div>

              {data.codeMode === 'blocks' && (
                <div className="space-y-2 rounded-2xl border border-wb-line bg-white p-3">
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { kind: 'drive_forward', label: '+ forward()' },
                        { kind: 'turn_left', label: '+ turnLeft()' },
                        { kind: 'if_ultrasonic_lt', label: '+ if sonar < 20' },
                        { kind: 'set_servo', label: '+ servo 90°' },
                        { kind: 'wait_ms', label: '+ wait 500ms' },
                      ] as const
                    ).map((b) => (
                      <button
                        key={b.kind}
                        type="button"
                        onClick={() => handleAddBlock(b.kind)}
                        className="rounded-lg bg-wb-bench px-2 py-1 text-[11px] font-semibold hover:bg-wb-line cursor-pointer"
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    {data.blocks.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-center justify-between rounded-lg bg-[#3B82F6] px-2.5 py-1.5 text-[11.5px] font-semibold text-white"
                      >
                        <span>
                          {b.kind}{' '}
                          {b.param !== undefined ? `(${b.param})` : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const nextBlocks = data.blocks.filter(
                              (x) => x.id !== b.id
                            )
                            commitData((prev) => ({
                              ...prev,
                              blocks: nextBlocks,
                              codeCpp: generateCppFromBlocks(nextBlocks),
                            }))
                          }}
                          className="text-white/80 hover:text-white cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="font-key text-[10px] uppercase tracking-wider text-wb-ink-3 mb-1">
                  {data.codeMode === 'blocks'
                    ? 'GENERATED ARDUINO C++'
                    : 'ARDUINO SKETCH'}
                </p>
                <div className="rounded-xl bg-[#030617] p-3 font-key text-[11.5px] leading-[1.5] text-[#7EE2A0]">
                  <textarea
                    rows={12}
                    value={data.codeCpp}
                    onChange={(e) =>
                      commitData((prev) => ({
                        ...prev,
                        codeCpp: e.target.value,
                      }))
                    }
                    className="w-full resize-none bg-transparent text-[#7EE2A0] focus:outline-none"
                  />
                </div>
              </div>

              {codeError && (
                <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-2.5 text-[12px] font-medium text-[#B91C1C]">
                  {codeError}
                </div>
              )}
            </div>
          )}

          {dock === 'sim' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-wb-line bg-white p-4 space-y-3">
                <p className="font-key text-[10.5px] font-bold uppercase tracking-wider text-wb-ink-3">
                  ENVIRONMENT &amp; GRAVITY
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['earth', 'moon', 'mars', 'zerog'] as const).map((env) => (
                    <button
                      key={env}
                      type="button"
                      onClick={() =>
                        commitData((prev) => ({
                          ...prev,
                          simulation: { ...prev.simulation, environment: env },
                        }))
                      }
                      className={`rounded-xl px-3 py-2 text-left text-[12px] font-semibold cursor-pointer ${
                        data.simulation.environment === env
                          ? 'bg-wb-orange text-white'
                          : 'bg-wb-bench text-wb-ink-2'
                      }`}
                    >
                      <div>{ENV_META[env].label}</div>
                      <div className="font-key text-[10px] opacity-85">
                        {ENV_META[env].gravity}
                      </div>
                    </button>
                  ))}
                </div>

                <div>
                  <p className="font-key text-[10.5px] font-bold uppercase tracking-wider text-wb-ink-3 mb-1.5">
                    SIMULATION SPEED
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[0.5, 1, 2].map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() =>
                          commitData((prev) => ({
                            ...prev,
                            simulation: { ...prev.simulation, speed: spd },
                          }))
                        }
                        className={`rounded-lg py-1.5 font-key text-[12px] font-bold cursor-pointer ${
                          data.simulation.speed === spd
                            ? 'bg-wb-ink text-white'
                            : 'bg-wb-bench text-wb-ink-2'
                        }`}
                      >
                        {spd}×
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-wb-line bg-white p-4 space-y-2 font-key text-[12px]">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-wb-ink-3">
                  LIVE TELEMETRY
                </p>
                <div className="flex justify-between">
                  <span>Status</span>
                  <span className={isSimulating ? 'text-[#22A653] font-bold' : ''}>
                    {isSimulating ? 'Running' : 'Stopped'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Ultrasonic</span>
                  <span>
                    {isSimulating
                      ? telemetry.distanceCm > 0
                        ? `${telemetry.distanceCm} cm`
                        : 'No sensor'
                      : '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Velocity</span>
                  <span>{isSimulating ? `${telemetry.speedMps} m/s` : '0 m/s'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Collision</span>
                  <span className={telemetry.colliding ? 'text-wb-orange font-bold' : ''}>
                    {telemetry.colliding ? 'Obstacle avoided!' : 'Clear'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* Center 3D Viewport */}
        <main className="relative flex-1 bg-white">
          <Workshop3DCanvas
            ref={canvasRef}
            projectData={data}
            selectedId={selectedId}
            onSelectObject={setSelectedId}
            showGrid={showGrid}
            showAxes={showAxes}
            isSimulating={isSimulating}
            onTelemetry={setTelemetry}
          />

          {/* Right Vertical Mode Dock */}
          <nav
            aria-label="Workshop modes"
            className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-1 rounded-[18px] border border-wb-line bg-white/95 p-1.5 shadow-lg z-20"
          >
            {(
              [
                { id: 'cad', label: 'CAD', icon: Box },
                { id: 'elec', label: 'ELEC', icon: Cpu },
                { id: 'code', label: 'CODE', icon: Code2 },
                { id: 'sim', label: 'SIM', icon: Play },
              ] as const
            ).map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDock(item.id)}
                  className={`flex w-14 flex-col items-center justify-center gap-1 rounded-xl py-2.5 font-key text-[10px] font-semibold cursor-pointer ${
                    dock === item.id
                      ? 'bg-wb-orange text-white'
                      : 'text-wb-ink-2 hover:bg-wb-bench'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
        </main>

        {/* Version History Drawer */}
        {versionsOpen && (
          <aside className="w-[300px] border-l border-wb-line bg-white p-4 overflow-y-auto z-20">
            <div className="flex items-center justify-between pb-3 border-b border-wb-line">
              <h2 className="font-brand text-[16px] font-bold">
                Version History
              </h2>
              <button
                type="button"
                onClick={() => setVersionsOpen(false)}
                className="text-wb-ink-3 hover:text-wb-ink cursor-pointer"
              >
                ×
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {versions.map((v) => (
                <div
                  key={v.id}
                  className="rounded-xl border border-wb-line bg-wb-bench/50 p-3"
                >
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-key font-bold">v{v.versionNumber}</span>
                    <span className="text-[11px] text-wb-ink-3">
                      {new Date(v.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-wb-ink-2">{v.note}</p>
                  <button
                    type="button"
                    onClick={() => handleRestoreVersion(v.id)}
                    className="mt-2 text-[11.5px] font-bold text-wb-orange hover:underline cursor-pointer"
                  >
                    Restore this version
                  </button>
                </div>
              ))}
            </div>
          </aside>
        )}
      </div>

      {/* Bottom Status Bar */}
      <footer className="flex h-8 shrink-0 items-center justify-between border-t border-wb-line bg-white px-4 text-[11.5px] text-wb-ink-3">
        <div className="flex items-center gap-4">
          <span>CAD Parts: {data.parts.length}</span>
          <span>Electronics: {data.electronics.length}</span>
          <span>Wires: {data.wires.length}</span>
          <span>
            Env: {ENV_META[data.simulation.environment].label} (
            {ENV_META[data.simulation.environment].gravity})
          </span>
        </div>
        <span className="hidden md:inline font-key">
          Orbit: Drag · Zoom: Scroll · Pan: Right-drag · Select: Click part
        </span>
      </footer>
    </div>
  )
}

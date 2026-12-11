import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  Plus,
  Play,
  Copy,
  Trash2,
  Pencil,
  Search,
  Clock,
  Layers,
  Cpu,
  CheckCircle2,
  FileEdit,
  X,
  FolderOpen,
} from 'lucide-react'
import { useAccount } from '../context/useAccount'
import { apiRequest, type RobotProjectRecord } from '../lib/api'
import { ELECTRONICS_CATALOG, type ProjectData } from '../shared/workshopTypes'
import { AppNavbar } from '../components/AppNavbar'

function formatRelative(iso: string | null) {
  if (!iso) return 'Never'
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return new Date(iso).toLocaleDateString()
}

export function DashboardPage() {
  const { user, navigate } = useAccount()
  const [projects, setProjects] = useState<RobotProjectRecord[]>([])
  const [stats, setStats] = useState({
    total: 0,
    drafts: 0,
    completed: 0,
    lastEdited: null as string | null,
  })
  const [loading, setLoading] = useState(true)

  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'recent' | 'name' | 'created'>('recent')
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'completed'>(
    'all'
  )

  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newTemplate, setNewTemplate] =
    useState<ProjectData['template']>('crawler')

  const [renameTarget, setRenameTarget] = useState<RobotProjectRecord | null>(
    null
  )
  const [renameValue, setRenameValue] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<RobotProjectRecord | null>(
    null
  )
  const [componentsOpen, setComponentsOpen] = useState(false)

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        q: query,
        sort,
        status: statusFilter,
      })
      const data = await apiRequest<{
        projects: RobotProjectRecord[]
        stats: typeof stats
      }>(`/api/projects?${params.toString()}`)
      setProjects(data.projects)
      setStats(data.stats)
    } finally {
      setLoading(false)
    }
  }, [query, sort, statusFilter])

  useEffect(() => {
    if (user) {
      fetchProjects()
    }
  }, [user, fetchProjects])

  if (!user) return null

  const initials = user.fullName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    const res = await apiRequest<{ project: RobotProjectRecord }>(
      '/api/projects',
      {
        method: 'POST',
        body: JSON.stringify({
          projectName: newName.trim() || 'Untitled Robot',
          description: newDesc.trim(),
          template: newTemplate,
        }),
      }
    )
    setCreateOpen(false)
    setNewName('')
    setNewDesc('')
    navigate('/workshop', { param: res.project.id })
  }

  const handleDuplicate = async (id: string) => {
    await apiRequest(`/api/projects/${id}/duplicate`, { method: 'POST' })
    fetchProjects()
  }

  const handleRenameSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!renameTarget || !renameValue.trim()) return
    await apiRequest(`/api/projects/${renameTarget.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ projectName: renameValue.trim() }),
    })
    setRenameTarget(null)
    fetchProjects()
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    await apiRequest(`/api/projects/${deleteTarget.id}`, { method: 'DELETE' })
    setDeleteTarget(null)
    fetchProjects()
  }

  const handleToggleStatus = async (proj: RobotProjectRecord) => {
    const next = proj.status === 'draft' ? 'completed' : 'draft'
    await apiRequest(`/api/projects/${proj.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    })
    fetchProjects()
  }

  const recentProject = projects[0]

  return (
    <div className="min-h-screen bg-wb-bench text-wb-ink">
      <AppNavbar />

      <main className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Welcome Banner */}
        <section className="wb-panel p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-center gap-4">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.fullName}
                className="h-16 w-16 rounded-2xl object-cover border border-wb-line"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-wb-orange font-brand text-[22px] font-bold text-white shadow-sm">
                {initials}
              </div>
            )}
            <div>
              <p className="font-key text-[11px] uppercase tracking-[0.14em] text-wb-ink-3">
                CONSTRUCTA WORKSPACE · @{user.username}
              </p>
              <h1 className="mt-1 font-brand text-[24px] sm:text-[32px] font-bold tracking-[-0.03em] text-wb-ink">
                Welcome back, {user.fullName}.
              </h1>
              <p className="mt-1 text-[14px] text-wb-ink-2">
                {user.bio || 'Ready to design, wire, and simulate your next robot.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="wb-btn wb-btn-primary h-12 px-6 text-[15px]"
            >
              <Plus className="h-4 w-4" />
              <span>Create New Robot</span>
            </button>
            {recentProject && (
              <button
                type="button"
                onClick={() =>
                  navigate('/workshop', { param: recentProject.id })
                }
                className="wb-btn h-12 border border-wb-line bg-white px-5 text-[14.5px] font-bold text-wb-ink hover:bg-wb-bench"
              >
                <FolderOpen className="h-4 w-4 text-wb-orange" />
                <span>Open Recent</span>
              </button>
            )}
          </div>
        </section>

        {/* Project Overview Stats + Quick Actions */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="wb-panel p-5">
            <p className="font-key text-[11px] uppercase tracking-wider text-wb-ink-3">
              Total Projects
            </p>
            <p className="mt-2 font-brand text-[28px] font-bold text-wb-ink">
              {stats.total}
            </p>
          </div>
          <div className="wb-panel p-5">
            <p className="font-key text-[11px] uppercase tracking-wider text-wb-ink-3">
              Drafts
            </p>
            <p className="mt-2 font-brand text-[28px] font-bold text-wb-orange">
              {stats.drafts}
            </p>
          </div>
          <div className="wb-panel p-5">
            <p className="font-key text-[11px] uppercase tracking-wider text-wb-ink-3">
              Completed
            </p>
            <p className="mt-2 font-brand text-[28px] font-bold text-wb-axis">
              {stats.completed}
            </p>
          </div>
          <div className="wb-panel p-5">
            <p className="font-key text-[11px] uppercase tracking-wider text-wb-ink-3">
              Last Edited
            </p>
            <p className="mt-2 font-brand text-[20px] font-bold text-wb-ink">
              {formatRelative(stats.lastEdited)}
            </p>
          </div>
        </section>

        {/* Quick Actions Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => {
              setNewTemplate('crawler')
              setCreateOpen(true)
            }}
            className="wb-panel p-4 text-left hover:border-wb-orange transition-colors cursor-pointer flex items-center gap-3"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0E9] text-wb-orange">
              <Plus className="h-5 w-5" />
            </span>
            <div>
              <p className="font-bold text-[14.5px]">Create New Robot</p>
              <p className="text-[12.5px] text-wb-ink-3">Start from scratch</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              recentProject
                ? navigate('/workshop', { param: recentProject.id })
                : setCreateOpen(true)
            }
            className="wb-panel p-4 text-left hover:border-wb-orange transition-colors cursor-pointer flex items-center gap-3"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F7EE] text-[#1F8F55]">
              <Clock className="h-5 w-5" />
            </span>
            <div>
              <p className="font-bold text-[14.5px]">Open Recent Project</p>
              <p className="text-[12.5px] text-wb-ink-3 truncate max-w-[160px]">
                {recentProject ? recentProject.projectName : 'No recent builds yet'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setNewTemplate('arm')
              setCreateOpen(true)
            }}
            className="wb-panel p-4 text-left hover:border-wb-orange transition-colors cursor-pointer flex items-center gap-3"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F6FD] text-[#0369A1]">
              <Layers className="h-5 w-5" />
            </span>
            <div>
              <p className="font-bold text-[14.5px]">Browse Templates</p>
              <p className="text-[12.5px] text-wb-ink-3">
                Crawler, Arm, Humanoid, Rover
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setComponentsOpen(true)}
            className="wb-panel p-4 text-left hover:border-wb-orange transition-colors cursor-pointer flex items-center gap-3"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-wb-bench text-wb-ink">
              <Cpu className="h-5 w-5" />
            </span>
            <div>
              <p className="font-bold text-[14.5px]">Explore Components</p>
              <p className="text-[12.5px] text-wb-ink-3">
                Arduino, ESP32, sensors &amp; more
              </p>
            </div>
          </button>
        </section>

        {/* Main Projects + Activity Grid */}
        <div id="my-projects" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-9 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-brand text-[22px] font-bold text-wb-ink">
                My Projects
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-wb-ink-3" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search projects..."
                    className="rounded-full border border-wb-line bg-white py-1.5 pl-8 pr-3 text-[13px] focus:border-wb-orange focus:outline-none"
                  />
                </div>

                <select
                  aria-label="Filter status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'all' | 'draft' | 'completed')
                  }
                  className="rounded-full border border-wb-line bg-white px-3 py-1.5 text-[13px] font-medium"
                >
                  <option value="all">All status</option>
                  <option value="draft">Drafts</option>
                  <option value="completed">Completed</option>
                </select>

                <select
                  aria-label="Sort projects"
                  value={sort}
                  onChange={(e) =>
                    setSort(e.target.value as 'recent' | 'name' | 'created')
                  }
                  className="rounded-full border border-wb-line bg-white px-3 py-1.5 text-[13px] font-medium"
                >
                  <option value="recent">Sort: Recent</option>
                  <option value="name">Sort: Name</option>
                  <option value="created">Sort: Created</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="wb-panel p-12 text-center text-wb-ink-3">
                Loading your projects…
              </div>
            ) : projects.length === 0 ? (
              <div className="wb-panel p-12 text-center">
                <p className="font-brand text-[18px] font-bold text-wb-ink">
                  No projects yet
                </p>
                <p className="mt-1.5 text-[14px] text-wb-ink-2">
                  Create your first 3D robot project to design, wire, code, and
                  simulate it.
                </p>
                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className="wb-btn wb-btn-primary mt-5 h-11 px-5 text-[14px]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create New Robot</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {projects.map((proj) => (
                  <article
                    key={proj.id}
                    className="wb-panel overflow-hidden flex flex-col justify-between"
                  >
                    <div className="wb-grid-bg relative h-[150px] border-b border-wb-line p-3 flex flex-col justify-between overflow-hidden">
                      {proj.thumbnailUrl && (
                        <img
                          src={proj.thumbnailUrl}
                          alt={proj.projectName}
                          className="absolute inset-0 h-full w-full object-cover opacity-90"
                        />
                      )}
                      <div className="relative z-10 flex items-center justify-between">
                        <span className="rounded-full border border-wb-line bg-white/95 px-2.5 py-0.5 font-key text-[10.5px] font-bold uppercase text-wb-ink">
                          {proj.projectData.template}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(proj)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold cursor-pointer ${
                            proj.status === 'completed'
                              ? 'bg-[#E8F7EE] text-[#1F8F55]'
                              : 'bg-white/95 border border-wb-line text-wb-ink-2'
                          }`}
                        >
                          {proj.status === 'completed' ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <FileEdit className="h-3 w-3" />
                          )}
                          <span className="capitalize">{proj.status}</span>
                        </button>
                      </div>

                      <div className="relative z-10 flex items-center justify-between rounded-lg bg-white/90 px-2.5 py-1 font-key text-[11px] text-wb-ink-2">
                        <span>{proj.projectData.parts.length} CAD parts</span>
                        <span>{proj.projectData.electronics.length} electronics</span>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-brand text-[16.5px] font-bold text-wb-ink truncate">
                            {proj.projectName}
                          </h3>
                          <button
                            type="button"
                            aria-label={`Rename ${proj.projectName}`}
                            onClick={() => {
                              setRenameTarget(proj)
                              setRenameValue(proj.projectName)
                            }}
                            className="text-wb-ink-3 hover:text-wb-ink cursor-pointer p-1"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-1 text-[12px] text-wb-ink-3">
                          Saved {formatRelative(proj.updatedAt)}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            navigate('/workshop', { param: proj.id })
                          }
                          className="wb-btn wb-btn-primary flex-1 h-9 px-3 text-[13px]"
                        >
                          <Play className="h-3 w-3 fill-white" />
                          <span>Open</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Duplicate ${proj.projectName}`}
                          onClick={() => handleDuplicate(proj.id)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-wb-line bg-white text-wb-ink-2 hover:text-wb-ink hover:bg-wb-bench cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${proj.projectName}`}
                          onClick={() => setDeleteTarget(proj)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-wb-line bg-white text-wb-ink-2 hover:text-[#B91C1C] hover:border-[#FCA5A5] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* User Activity Sidebar */}
          <aside className="lg:col-span-3 space-y-4">
            <h2 className="font-brand text-[20px] font-bold text-wb-ink">
              Recent Activity
            </h2>
            <div className="wb-panel p-4 space-y-3">
              {projects.length === 0 ? (
                <p className="text-[13.5px] text-wb-ink-3">
                  Activity will appear here once you save a robot.
                </p>
              ) : (
                projects.slice(0, 6).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => navigate('/workshop', { param: p.id })}
                    className="w-full rounded-xl border border-wb-line/80 bg-wb-bench/50 p-3 text-left hover:bg-wb-bench transition-colors cursor-pointer"
                  >
                    <p className="text-[13.5px] font-bold text-wb-ink truncate">
                      {p.projectName}
                    </p>
                    <p className="mt-0.5 font-key text-[11px] text-wb-ink-3">
                      Last saved {formatRelative(p.updatedAt)}
                    </p>
                  </button>
                ))
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Create Robot Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="wb-panel relative w-full max-w-lg p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="absolute right-4 top-4 text-wb-ink-3 hover:text-wb-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <h2 className="font-brand text-[22px] font-bold">Create New Robot</h2>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="block text-[13px] font-bold mb-1.5">
                  Project name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ultrasonic Mars Crawler"
                  className="w-full rounded-xl border border-wb-line px-3.5 py-2.5 text-[14.5px] focus:border-wb-orange focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[13px] font-bold mb-1.5">
                  Description (optional)
                </label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="4-legged autonomous obstacle bot"
                  className="w-full rounded-xl border border-wb-line px-3.5 py-2.5 text-[14.5px] focus:border-wb-orange focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[13px] font-bold mb-1.5">
                  Template
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(
                    [
                      { id: 'crawler', label: 'Crawler' },
                      { id: 'arm', label: 'Arm' },
                      { id: 'humanoid', label: 'Humanoid' },
                      { id: 'rover', label: 'Rover' },
                      { id: 'blank', label: 'Blank' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setNewTemplate(t.id)}
                      className={`rounded-xl border py-2 text-[12.5px] font-semibold cursor-pointer ${
                        newTemplate === t.id
                          ? 'border-wb-ink bg-wb-ink text-white'
                          : 'border-wb-line bg-white text-wb-ink-2 hover:bg-wb-bench'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="submit"
                className="wb-btn wb-btn-primary h-11 w-full text-[15px]"
              >
                Create &amp; Launch Workshop
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Rename Modal */}
      {renameTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setRenameTarget(null)}
        >
          <div
            className="wb-panel w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-brand text-[20px] font-bold">Rename Project</h2>
            <form onSubmit={handleRenameSubmit} className="mt-4 space-y-4">
              <input
                type="text"
                required
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                className="w-full rounded-xl border border-wb-line px-3.5 py-2.5 text-[14.5px] focus:border-wb-orange focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRenameTarget(null)}
                  className="rounded-xl border border-wb-line px-4 py-2 text-[13.5px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="wb-btn wb-btn-primary px-5 py-2 text-[13.5px]"
                >
                  Save name
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="wb-panel w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-brand text-[20px] font-bold text-[#B91C1C]">
              Delete project?
            </h2>
            <p className="mt-2 text-[14px] text-wb-ink-2">
              This will permanently delete{' '}
              <strong>{deleteTarget.projectName}</strong> and all of its saved
              versions.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-wb-line px-4 py-2 text-[13.5px] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="rounded-xl bg-[#D13B41] px-4 py-2 text-[13.5px] font-bold text-white hover:bg-[#b82e33] cursor-pointer"
              >
                Delete project
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Explore Components Modal */}
      {componentsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setComponentsOpen(false)}
        >
          <div
            className="wb-panel relative w-full max-w-2xl p-6 max-h-[82vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setComponentsOpen(false)}
              className="absolute right-4 top-4 text-wb-ink-3 hover:text-wb-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <h2 className="font-brand text-[22px] font-bold">
              Constructa Component Library
            </h2>
            <p className="mt-1 text-[13.5px] text-wb-ink-2">
              Available boards, actuators, sensors, and power modules inside the
              3D Workshop.
            </p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ELECTRONICS_CATALOG.map((item) => (
                <div
                  key={item.catalogId}
                  className="rounded-xl border border-wb-line bg-wb-bench/50 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[14px]">{item.name}</span>
                    <span className="rounded-full bg-white px-2 py-0.5 font-key text-[10px] uppercase text-wb-ink-3 border border-wb-line">
                      {item.category}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-wb-ink-2">
                    {item.subtitle}
                  </p>
                  <p className="mt-2 font-key text-[10.5px] text-wb-ink-3">
                    Pins: {item.pins.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

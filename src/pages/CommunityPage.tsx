import { useCallback, useEffect, useState } from 'react'
import { Heart, Copy, Search, X, Check } from 'lucide-react'
import { useAccount } from '../context/useAccount'
import { apiRequest, type RobotProjectRecord } from '../lib/api'
import type { ProjectData } from '../shared/workshopTypes'
import { Hero3DCanvas, type HeroRobotType } from '../components/Hero3DCanvas'

interface PublicBuildItem {
  id: string
  title: string
  description: string
  maker: string
  username: string
  likes: number
  likedByMe: boolean
  updatedAt: string
  projectData: ProjectData
}

export function CommunityPage() {
  const { navigate, user } = useAccount()
  const [builds, setBuilds] = useState<PublicBuildItem[]>([])
  const [sort, setSort] = useState<'liked' | 'newest'>('liked')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [viewing, setViewing] = useState<PublicBuildItem | null>(null)
  const [reusedProject, setReusedProject] = useState<RobotProjectRecord | null>(
    null
  )

  const fetchBuilds = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ sort, q: query })
      const res = await apiRequest<{ builds: PublicBuildItem[] }>(
        `/api/community?${params.toString()}`
      )
      setBuilds(res.builds)
    } finally {
      setLoading(false)
    }
  }, [sort, query])

  useEffect(() => {
    fetchBuilds()
  }, [fetchBuilds])

  const handleLike = async (build: PublicBuildItem) => {
    if (!user) {
      navigate('/login')
      return
    }
    const res = await apiRequest<{ liked: boolean; likes: number }>(
      `/api/community/${build.id}/like`,
      { method: 'POST' }
    )
    setBuilds((prev) =>
      prev.map((b) =>
        b.id === build.id
          ? { ...b, likedByMe: res.liked, likes: res.likes }
          : b
      )
    )
  }

  const handleReuse = async (build: PublicBuildItem) => {
    if (!user) {
      navigate('/login')
      return
    }
    const res = await apiRequest<{ project: RobotProjectRecord }>(
      `/api/community/${build.id}/clone`,
      { method: 'POST' }
    )
    setReusedProject(res.project)
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-white text-wb-ink pb-24">
      <div className="wb-floor opacity-60" aria-hidden="true" />

      <div className="relative z-20 flex justify-center px-4 pt-5">
        <nav className="inline-flex flex-wrap items-center gap-2 sm:gap-3 rounded-full border border-wb-line bg-white/95 px-4 py-2 shadow-md backdrop-blur-md">
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="Constructa home"
            className="cursor-pointer"
          >
            <img
              src="/assets/constructa-logo-cCzVX7nZ.webp"
              alt="Constructa"
              className="h-8 w-auto"
            />
          </button>

          <span className="h-5 w-px bg-wb-line" />

          <span className="rounded-full bg-wb-ink px-3.5 py-1 text-[13px] font-semibold text-white">
            Community
          </span>
          <button
            type="button"
            onClick={() => navigate('/updates')}
            className="rounded-full px-3 py-1 text-[13px] font-medium text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
          >
            Updates
          </button>

          <span className="h-5 w-px bg-wb-line" />

          {user ? (
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="rounded-full bg-wb-orange px-4 py-1.5 text-[13px] font-bold text-white hover:bg-[#ff7a49] cursor-pointer"
            >
              Dashboard
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="px-2.5 py-1 text-[13px] font-semibold text-wb-ink hover:text-wb-orange cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className="rounded-full bg-wb-orange px-4 py-1.5 text-[13px] font-bold text-white hover:bg-[#ff7a49] cursor-pointer"
              >
                Create Account
              </button>
            </>
          )}
        </nav>
      </div>

      <div className="relative z-10 mx-auto max-w-[960px] px-4 sm:px-6 pt-12">
        {reusedProject && (
          <div className="mb-5 flex items-center justify-between rounded-2xl border border-[#B7E4C7] bg-[#E8F7EE] px-4 py-3 text-[14px] font-semibold text-[#1F8F55]">
            <span className="inline-flex items-center gap-2">
              <Check className="h-4 w-4" />
              <span>Added &quot;{reusedProject.projectName}&quot; to your projects!</span>
            </span>
            <button
              type="button"
              onClick={() => navigate('/workshop', { param: reusedProject.id })}
              className="underline font-bold cursor-pointer"
            >
              Open in Workshop →
            </button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-baseline gap-6">
            <h1 className="font-brand text-[32px] sm:text-[38px] font-bold tracking-[-0.04em] text-wb-ink">
              Community
            </h1>

            <div className="flex items-center gap-4 text-[14px] font-semibold">
              <button
                type="button"
                onClick={() => setSort('liked')}
                className={`pb-1 border-b-2 transition-colors cursor-pointer ${
                  sort === 'liked'
                    ? 'border-wb-orange text-wb-ink'
                    : 'border-transparent text-wb-ink-3 hover:text-wb-ink'
                }`}
              >
                Most liked
              </button>
              <button
                type="button"
                onClick={() => setSort('newest')}
                className={`pb-1 border-b-2 transition-colors cursor-pointer ${
                  sort === 'newest'
                    ? 'border-wb-orange text-wb-ink'
                    : 'border-transparent text-wb-ink-3 hover:text-wb-ink'
                }`}
              >
                Newest
              </button>
            </div>
          </div>

          <div className="relative w-full sm:w-[270px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-wb-ink-3" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search builds or makers"
              className="w-full rounded-full border border-wb-line bg-white py-2 pl-10 pr-4 text-[14px] text-wb-ink placeholder:text-wb-ink-3 focus:border-wb-orange focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-[20px] border border-wb-line bg-white shadow-sm divide-y divide-wb-line">
          {loading ? (
            <div className="p-10 text-center text-[15px] text-wb-ink-3">
              Loading community builds…
            </div>
          ) : builds.length === 0 ? (
            <div className="p-10 text-center text-[15px] text-wb-ink-3">
              No public builds yet. Publish a project from your Workshop or
              Dashboard to share it here!
            </div>
          ) : (
            builds.map((build, idx) => {
              const rank = idx + 1
              const isTop = rank <= 3
              const initials = build.maker
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()

              return (
                <div
                  key={build.id}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-4 sm:px-6 py-4 hover:bg-wb-bench/40 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <span
                      className={`w-6 text-center font-key text-[13px] font-bold shrink-0 ${
                        isTop ? 'text-wb-orange' : 'text-wb-ink-3'
                      }`}
                    >
                      {rank}
                    </span>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                        isTop
                          ? 'bg-[#FFF0E9] text-wb-orange'
                          : 'bg-wb-bench text-wb-ink-2'
                      }`}
                    >
                      {initials}
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewing(build)}
                      className="text-left min-w-0 cursor-pointer"
                    >
                      <div className="truncate text-[14.5px] font-bold text-wb-ink">
                        {build.title}
                      </div>
                      <div className="truncate text-[12.5px] text-wb-ink-3">
                        <span className="font-medium text-wb-ink-2">
                          {build.maker}
                        </span>{' '}
                        · @{build.username}
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleLike(build)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                        build.likedByMe
                          ? 'bg-[#FFF0E9] text-wb-orange'
                          : 'text-wb-ink-2 hover:bg-wb-bench'
                      }`}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          build.likedByMe ? 'fill-wb-orange' : ''
                        }`}
                      />
                      <span>{build.likes}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleReuse(build)}
                      className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-wb-ink-2 hover:bg-wb-bench hover:text-wb-ink cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>Reuse</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setViewing(build)}
                      className="rounded-xl border border-wb-line bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-wb-ink hover:bg-wb-bench cursor-pointer"
                    >
                      View
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {viewing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setViewing(null)}
        >
          <div
            className="wb-panel relative w-full max-w-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setViewing(null)}
              aria-label="Close"
              className="absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white text-wb-ink shadow-sm hover:bg-wb-bench cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative h-[300px] bg-white border-b border-wb-line">
              <Hero3DCanvas
                robotType={
                  (['crawler', 'arm', 'humanoid'].includes(
                    viewing.projectData.template
                  )
                    ? viewing.projectData.template
                    : 'crawler') as HeroRobotType
                }
              />
            </div>

            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-brand text-[22px] font-bold text-wb-ink">
                    {viewing.title}
                  </h2>
                  <p className="text-[13.5px] text-wb-ink-3">
                    by {viewing.maker} · {viewing.projectData.parts.length} parts
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleReuse(viewing)
                    setViewing(null)
                  }}
                  className="wb-btn wb-btn-primary h-10 px-5 text-[14px]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Reuse in my workshop</span>
                </button>
              </div>
              {viewing.description && (
                <p className="mt-3 text-[14.5px] text-wb-ink-2">
                  {viewing.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

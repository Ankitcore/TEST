import type { ProjectData } from '../shared/workshopTypes'

export interface UserProfile {
  id: string
  fullName: string
  username: string
  email: string
  avatarUrl: string | null
  bio: string
  emailVerified: boolean
  connectedAccounts: Record<string, boolean>
  createdAt: string
  updatedAt: string
}

export interface UserPreferences {
  theme: string
  notificationsEnabled: boolean
  defaultEnv: 'earth' | 'moon' | 'mars' | 'zerog'
  defaultCodeMode: 'cpp' | 'blocks'
  updatedAt: string
}

export interface RobotProjectRecord {
  id: string
  userId: string
  projectName: string
  description: string
  thumbnailUrl: string | null
  projectData: ProjectData
  status: 'draft' | 'completed'
  isPublic: boolean
  likesCount: number
  createdAt: string
  updatedAt: string
  lastOpenedAt: string
}

export interface ProjectVersionRecord {
  id: string
  versionNumber: number
  projectData: ProjectData
  note: string
  createdAt: string
}

export interface DevMailMessage {
  id: string
  to_email: string
  subject: string
  text_body: string
  action_url: string
  kind: string
  created_at: string
}

export class ApiError extends Error {
  status: number
  code?: string
  email?: string
  constructor(message: string, status: number, code?: string, email?: string) {
    super(message)
    this.status = status
    this.code = code
    this.email = email
  }
}

export async function apiRequest<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      ...(options?.body instanceof FormData
        ? {}
        : { 'Content-Type': 'application/json' }),
      ...options?.headers,
    },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new ApiError(
      data.error || `Request failed (${res.status})`,
      res.status,
      data.code,
      data.email
    )
  }
  return data as T
}

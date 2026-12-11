import { createContext } from 'react'
import type { UserPreferences, UserProfile } from '../lib/api'

export type AppRoute =
  | '/'
  | '/login'
  | '/signup'
  | '/verify-email'
  | '/forgot-password'
  | '/reset-password'
  | '/dashboard'
  | '/account'
  | '/settings'
  | '/workshop'
  | '/updates'
  | '/community'
  | '/privacy'

export interface AccountContextValue {
  route: AppRoute
  routeParam: string | null
  navigate: (to: AppRoute, options?: { param?: string; hash?: string; search?: string }) => void
  authLoading: boolean
  user: UserProfile | null
  preferences: UserPreferences | null
  googleEnabled: boolean
  refreshSession: () => Promise<void>
  setAuthState: (user: UserProfile | null, preferences: UserPreferences | null) => void
  logout: () => Promise<void>
}

export const AccountContext = createContext<AccountContextValue | null>(null)

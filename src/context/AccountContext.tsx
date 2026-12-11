import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { apiRequest, type UserPreferences, type UserProfile } from '../lib/api'
import { AccountContext, type AppRoute } from './accountContextDef'

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/login',
  '/signup',
  '/verify-email',
  '/forgot-password',
  '/reset-password',
  '/dashboard',
  '/account',
  '/settings',
  '/workshop',
  '/updates',
  '/community',
  '/privacy',
]

function parseLocation(): { route: AppRoute; param: string | null } {
  const pathname = window.location.pathname
  if (pathname.startsWith('/workshop/')) {
    const id = pathname.slice('/workshop/'.length).trim()
    return { route: '/workshop', param: id || null }
  }
  const normalized = VALID_ROUTES.includes(pathname as AppRoute)
    ? (pathname as AppRoute)
    : '/'
  return { route: normalized, param: null }
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [{ route, param }, setLoc] = useState(parseLocation)
  const [authLoading, setAuthLoading] = useState(true)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [preferences, setPreferences] = useState<UserPreferences | null>(null)
  const [googleEnabled, setGoogleEnabled] = useState(false)

  const refreshSession = useCallback(async () => {
    try {
      const [me, providers] = await Promise.all([
        apiRequest<{
          authenticated: boolean
          user: UserProfile | null
          preferences: UserPreferences | null
        }>('/api/auth/me'),
        apiRequest<{ googleEnabled: boolean }>('/api/auth/providers').catch(
          () => ({ googleEnabled: false })
        ),
      ])
      setUser(me.authenticated ? me.user : null)
      setPreferences(me.authenticated ? me.preferences : null)
      setGoogleEnabled(providers.googleEnabled)
    } catch {
      setUser(null)
      setPreferences(null)
    } finally {
      setAuthLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshSession()
  }, [refreshSession])

  useEffect(() => {
    const onPop = () => setLoc(parseLocation())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = useCallback(
    (
      to: AppRoute,
      options?: { param?: string; hash?: string; search?: string }
    ) => {
      const base = options?.param ? `${to}/${options.param}` : to
      const search = options?.search ? options.search : ''
      const hash = options?.hash ? options.hash : ''
      const nextUrl = `${base}${search}${hash}`
      window.history.pushState({}, '', nextUrl)
      setLoc({ route: to, param: options?.param ?? null })

      if (hash) {
        setTimeout(() => {
          document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
        }, 60)
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' })
      }
    },
    []
  )

  const setAuthState = useCallback(
    (nextUser: UserProfile | null, nextPrefs: UserPreferences | null) => {
      setUser(nextUser)
      setPreferences(nextPrefs)
    },
    []
  )

  const logout = useCallback(async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => {})
    setUser(null)
    setPreferences(null)
    navigate('/')
  }, [navigate])

  return (
    <AccountContext.Provider
      value={{
        route,
        routeParam: param,
        navigate,
        authLoading,
        user,
        preferences,
        googleEnabled,
        refreshSession,
        setAuthState,
        logout,
      }}
    >
      {children}
    </AccountContext.Provider>
  )
}

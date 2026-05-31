import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import type { User } from '@/shared/types/domain'

interface SessionState {
  currentUser: User | null
  accessToken: string | null
  isAuthenticated: boolean
  login: (payload: { user: User; accessToken: string }) => void
  logout: () => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      currentUser: null,
      accessToken: null,
      isAuthenticated: false,
      login: ({ user, accessToken }) =>
        set({
          currentUser: user,
          accessToken,
          isAuthenticated: true,
        }),
      logout: () =>
        set({
          currentUser: null,
          accessToken: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'geoeco-ops-session',
      version: 2,
      migrate: (persistedState) => {
        const state = persistedState as Partial<SessionState> | undefined

        if (!state?.currentUser || !state?.accessToken) {
          return {
            currentUser: null,
            accessToken: null,
            isAuthenticated: false,
            login: () => undefined,
            logout: () => undefined,
          }
        }

        return state as SessionState
      },
    },
  ),
)

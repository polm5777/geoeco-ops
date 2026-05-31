import { useSessionStore } from '@/shared/store/session-store'

export function useCurrentUser() {
  const currentUser = useSessionStore((state) => state.currentUser)
  const isAuthenticated = useSessionStore((state) => state.isAuthenticated)

  return {
    currentUser,
    currentUserId: currentUser?.id ?? null,
    isAuthenticated,
  }
}

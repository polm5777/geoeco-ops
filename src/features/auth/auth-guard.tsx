import type { PropsWithChildren } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { useCurrentUser } from '@/hooks/use-current-user'

export function AuthGuard({ children }: PropsWithChildren) {
  const location = useLocation()
  const { isAuthenticated, currentUser } = useCurrentUser()

  if (!isAuthenticated || !currentUser) {
    return <Navigate replace state={{ from: location.pathname }} to="/login" />
  }

  return <>{children}</>
}

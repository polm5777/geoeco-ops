import type { PropsWithChildren } from 'react'
import { Navigate } from 'react-router-dom'

import { useCurrentUser } from '@/hooks/use-current-user'

export function GuestGuard({ children }: PropsWithChildren) {
  const { isAuthenticated, currentUser } = useCurrentUser()

  if (isAuthenticated && currentUser) {
    return <Navigate replace to="/" />
  }

  return <>{children}</>
}

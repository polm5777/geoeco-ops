import { ShieldAlert } from 'lucide-react'
import type { PropsWithChildren } from 'react'

import { useCurrentUser } from '@/hooks/use-current-user'
import { roleLabels } from '@/shared/lib/format'
import { Card } from '@/shared/ui/card'
import type { UserRole } from '@/shared/types/domain'

export function RoleGuard({
  allowedRoles,
  children,
}: PropsWithChildren<{ allowedRoles: UserRole[] }>) {
  const { currentUser } = useCurrentUser()

  if (!currentUser) {
    return null
  }

  if (allowedRoles.includes(currentUser.role)) {
    return <>{children}</>
  }

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Card className="max-w-xl space-y-4 p-7">
        <div className="inline-flex rounded-2xl bg-rose-50 p-3 text-rose-700">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-slate-950">Доступ ограничен</h2>
          <p className="text-sm leading-6 text-slate-600">
            У текущей роли нет прав на этот раздел. Доступ разрешен ролям: {allowedRoles.map((role) => roleLabels[role]).join(', ')}.
          </p>
        </div>
      </Card>
    </div>
  )
}

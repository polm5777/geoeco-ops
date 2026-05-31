import type { LucideIcon } from 'lucide-react'

import { Card } from '@/shared/ui/card'

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon
  title: string
  description: string
}) {
  return (
    <Card className="flex min-h-40 flex-col items-center justify-center gap-2 p-6 text-center" variant="subtle">
      <div className="rounded-2xl bg-slate-100 p-2.5 text-slate-600">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-lg font-semibold text-[color:var(--text-primary)]">{title}</h3>
      <p className="max-w-md text-sm leading-6 text-[color:var(--text-secondary)]">{description}</p>
    </Card>
  )
}

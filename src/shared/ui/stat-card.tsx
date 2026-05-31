import type { LucideIcon } from 'lucide-react'

import { cn } from '@/shared/lib/cn'
import { Card } from '@/shared/ui/card'

const toneMap = {
  neutral: {
    icon: 'bg-slate-900 text-white',
    hint: 'text-slate-500',
  },
  success: {
    icon: 'bg-emerald-600 text-white',
    hint: 'text-emerald-700',
  },
  warning: {
    icon: 'bg-amber-500 text-slate-950',
    hint: 'text-amber-700',
  },
  danger: {
    icon: 'bg-rose-600 text-white',
    hint: 'text-rose-700',
  },
  info: {
    icon: 'bg-cyan-700 text-white',
    hint: 'text-cyan-700',
  },
} as const

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'neutral',
}: {
  label: string
  value: string
  hint: string
  icon: LucideIcon
  tone?: keyof typeof toneMap
}) {
  return (
    <Card className="p-4" interactive variant="elevated">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[color:var(--text-muted)]">
            {label}
          </p>
          <h2 className="text-[28px] font-semibold leading-none text-[color:var(--text-primary)]">{value}</h2>
          <p className={cn('text-xs font-medium', toneMap[tone].hint)}>{hint}</p>
        </div>
        <div className={cn('rounded-2xl p-2.5 shadow-sm', toneMap[tone].icon)}>
          <Icon className="h-4.5 w-4.5" />
        </div>
      </div>
    </Card>
  )
}

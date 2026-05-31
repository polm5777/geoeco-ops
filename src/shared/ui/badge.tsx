import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'

import { cn } from '@/shared/lib/cn'

const badgeVariants = cva(
  'inline-flex items-center rounded-[var(--radius-pill)] border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]',
  {
    variants: {
      tone: {
        neutral: 'border-[color:var(--border-soft)] bg-white/70 text-[color:var(--text-secondary)]',
        emerald: 'border-transparent bg-[color:var(--success-50)] text-[color:var(--success-500)]',
        amber: 'border-transparent bg-[color:var(--warning-50)] text-[color:var(--warning-500)]',
        rose: 'border-transparent bg-[color:var(--danger-50)] text-[color:var(--danger-500)]',
        cyan: 'border-transparent bg-[color:var(--analytic-50)] text-[color:var(--analytic-500)]',
        teal: 'border-transparent bg-[color:var(--accent-50)] text-[color:var(--accent-600)]',
      },
    },
    defaultVariants: {
      tone: 'neutral',
    },
  },
)

type BadgeProps = HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />
}

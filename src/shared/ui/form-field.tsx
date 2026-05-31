import type { PropsWithChildren, ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'

export function FormField({
  label,
  hint,
  error,
  className,
  children,
}: PropsWithChildren<{
  label: string
  hint?: string
  error?: string
  className?: string
}>) {
  return (
    <div className={cn('space-y-2.5', className)}>
      <div className="space-y-1">
        <label className="text-sm font-semibold text-[color:var(--text-primary)]">{label}</label>
        {hint ? <p className="text-xs text-[color:var(--text-muted)]">{hint}</p> : null}
      </div>
      {children}
      {error ? <p className="text-xs text-[color:var(--danger-500)]">{error}</p> : null}
    </div>
  )
}

export function FieldDescription({ children }: { children: ReactNode }) {
  return <p className="text-xs leading-6 text-[color:var(--text-muted)]">{children}</p>
}

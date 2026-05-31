import type { SelectHTMLAttributes } from 'react'

import { ChevronDown } from 'lucide-react'

import { cn } from '@/shared/lib/cn'

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        className={cn(
          'w-full appearance-none rounded-[var(--radius-md)] border border-[color:var(--border-soft)] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(247,251,249,0.92))] px-4 py-3 pr-11 text-sm text-[color:var(--text-primary)] shadow-[var(--shadow-inset)] outline-none transition-all hover:border-[color:rgba(15,124,114,0.18)] focus-visible:border-[color:var(--accent-500)]',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--text-muted)]" />
    </div>
  )
}

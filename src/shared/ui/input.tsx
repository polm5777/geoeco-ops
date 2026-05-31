import type { InputHTMLAttributes } from 'react'

import { cn } from '@/shared/lib/cn'

const baseClassName =
  'w-full rounded-[var(--radius-md)] border border-[color:var(--border-soft)] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(247,251,249,0.92))] px-4 py-3 text-sm text-[color:var(--text-primary)] shadow-[var(--shadow-inset)] outline-none transition-all placeholder:text-[color:var(--text-muted)] hover:border-[color:rgba(15,124,114,0.18)] focus-visible:border-[color:var(--accent-500)]'

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(baseClassName, className)} {...props} />
}

import type { TextareaHTMLAttributes } from 'react'

import { cn } from '@/shared/lib/cn'

const baseClassName =
  'w-full rounded-[var(--radius-lg)] border border-[color:var(--border-soft)] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(247,251,249,0.94))] px-4 py-3 text-sm leading-7 text-[color:var(--text-primary)] shadow-[var(--shadow-inset)] outline-none transition-all placeholder:text-[color:var(--text-muted)] hover:border-[color:rgba(15,124,114,0.18)] focus-visible:border-[color:var(--accent-500)]'

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(baseClassName, className)} {...props} />
}

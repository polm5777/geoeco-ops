import type { ReactNode } from 'react'

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <div className="space-y-1.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[color:var(--accent-600)]">
          {eyebrow}
        </p>
        <h1 className="max-w-4xl text-[28px] font-semibold leading-tight text-[color:var(--text-primary)] lg:text-[34px]">
          {title}
        </h1>
        {description ? (
          <p className="max-w-3xl text-sm leading-6 text-[color:var(--text-secondary)]">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

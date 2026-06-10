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
    <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <div className="space-y-1.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[color:var(--accent-600)]">
          {eyebrow}
        </p>
        <h1 className="max-w-4xl break-words text-[24px] font-semibold leading-tight text-[color:var(--text-primary)] sm:text-[28px] lg:text-[34px]">
          {title}
        </h1>
        {description ? (
          <p className="max-w-3xl text-sm leading-6 text-[color:var(--text-secondary)]">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">{actions}</div> : null}
    </div>
  )
}

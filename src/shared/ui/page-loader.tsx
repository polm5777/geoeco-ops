import { Card } from '@/shared/ui/card'

export function PageLoader() {
  return (
    <Card
      aria-busy="true"
      className="flex min-h-64 items-center justify-center p-8 text-center"
      variant="subtle"
    >
      <div className="space-y-4">
        <div className="mx-auto h-12 w-12 animate-pulse rounded-full bg-[linear-gradient(135deg,var(--accent-600),var(--accent-400))]" />
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[color:var(--text-primary)]">Загружаем модуль</p>
          <p className="text-sm text-[color:var(--text-muted)]">
            Интерфейс подгружается по частям, чтобы приложение открывалось быстрее.
          </p>
        </div>
      </div>
    </Card>
  )
}

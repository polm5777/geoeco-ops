import { useUsers } from '@/hooks/use-geoeco-data'
import { roleLabels } from '@/shared/lib/format'
import { Badge } from '@/shared/ui/badge'
import { Card } from '@/shared/ui/card'
import { PageHeader } from '@/shared/ui/page-header'

export function UsersPage() {
  const { data = [] } = useUsers()

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Доступ" title="Пользователи и роли" />

      <div className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
        <Card className="space-y-4 p-6">
          {data.map((user) => (
            <div key={user.id} className="flex items-center justify-between rounded-[24px] border border-slate-200/70 bg-slate-50/70 p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-sm font-semibold text-white">
                  {user.avatar}
                </div>
                <div>
                  <p className="font-semibold text-slate-950">{user.name}</p>
                  <p className="text-sm text-slate-500">{user.title}</p>
                </div>
              </div>
              <Badge tone={user.role === 'director' ? 'emerald' : user.role === 'field' ? 'teal' : 'cyan'}>
                {roleLabels[user.role]}
              </Badge>
            </div>
          ))}
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="text-xl font-semibold tracking-[-0.03em] text-slate-950">Матрица доступа</h2>
          {[
            ['Руководитель', 'Создает заявки, назначает бригады, контролирует сводку, отчеты, архив и пользователей.'],
            ['Начальник бригады', 'Меняет статусы заявок, передает полевые метрики, наблюдения и ведет выездной контур.'],
            ['Аналитик', 'Обрабатывает результаты исследований, работает с аналитикой, отчетами и архивом.'],
          ].map(([name, roles]) => (
            <div key={name} className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4">
              <p className="font-semibold text-slate-900">{name}</p>
              <p className="mt-1 text-sm text-slate-500">{roles}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}

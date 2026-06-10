import { Camera, ClipboardList, MapPinned, TestTubeDiagonal } from 'lucide-react'
import { useMemo, useState } from 'react'

import { FieldUpdateForm } from '@/features/field/field-update-form'
import { useCurrentUser } from '@/hooks/use-current-user'
import { useResearchRequests } from '@/hooks/use-geoeco-data'
import { formatDate, formatPercent } from '@/shared/lib/format'
import { Badge } from '@/shared/ui/badge'
import { Card } from '@/shared/ui/card'
import { EmptyState } from '@/shared/ui/empty-state'
import { PageHeader } from '@/shared/ui/page-header'
import { PriorityBadge, RequestStatusBadge } from '@/shared/ui/status-badge'
import { StatCard } from '@/shared/ui/stat-card'

export function FieldOpsPage() {
  const { currentUser } = useCurrentUser()
  const { data: requests = [], refetch } = useResearchRequests()
  const activeRequests = useMemo(
    () => requests.filter((request) => ['scheduled', 'in_progress', 'review'].includes(request.status)),
    [requests],
  )
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(activeRequests[0]?.id ?? null)

  const selectedRequest =
    activeRequests.find((request) => request.id === selectedRequestId) ?? activeRequests[0] ?? null

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Выезды" title="Выезды и передача полевых данных" />

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          hint="по активному контуру"
          icon={ClipboardList}
          label="Заявки в работе"
          tone="neutral"
          value={String(activeRequests.length)}
        />
        <StatCard
          hint="уже на маршруте"
          icon={MapPinned}
          label="Активные выезды"
          tone="info"
          value={String(activeRequests.filter((request) => request.fieldVisit.status === 'active').length)}
        />
        <StatCard
          hint="после полевого ввода"
          icon={TestTubeDiagonal}
          label="На проверке"
          tone="warning"
          value={String(activeRequests.filter((request) => request.status === 'review').length)}
        />
        <StatCard
          hint="требуют загрузки"
          icon={Camera}
          label="Без фото"
          tone="danger"
          value={String(activeRequests.filter((request) => request.fieldVisit.attachments.length === 0).length)}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[0.82fr_1.18fr]">
        <Card className="space-y-4 p-4 sm:p-5" variant="elevated">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--accent-600)]">
                Очередь
              </p>
              <h2 className="mt-1 text-lg font-semibold text-[color:var(--text-primary)]">Задачи бригады</h2>
            </div>
            <Badge tone="neutral">{activeRequests.length}</Badge>
          </div>

          {activeRequests.length ? (
            <div className="space-y-2">
              {activeRequests.map((request) => (
                <button
                  key={request.id}
                  className={`w-full rounded-[18px] border px-4 py-3 text-left transition ${
                    request.id === selectedRequest?.id
                      ? 'border-cyan-200 bg-cyan-50/70'
                      : 'border-[color:var(--border-soft)] bg-[color:var(--surface-muted)] hover:bg-white'
                  }`}
                  onClick={() => setSelectedRequestId(request.id)}
                  type="button"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="neutral">{request.id}</Badge>
                    <PriorityBadge priority={request.priority} />
                    <RequestStatusBadge status={request.status} />
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[color:var(--text-primary)]">{request.title}</h3>
                  <p className="mt-1 text-sm text-[color:var(--text-muted)]">{request.territoryName}</p>
                  <div className="mt-3 h-1.5 rounded-full bg-slate-200">
                    <div
                      className="h-1.5 rounded-full bg-cyan-700"
                      style={{ width: `${request.fieldVisit.progress}%` }}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[color:var(--text-muted)]">
                    <span>{formatPercent(request.fieldVisit.progress)}</span>
                    <span>{formatDate(request.updatedAt)}</span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="Активных выездов нет"
              description="После назначения заявки она появится в этой очереди."
            />
          )}
        </Card>

        <div className="space-y-4">
          {selectedRequest ? (
            <>
              <FieldUpdateForm
                request={selectedRequest}
                onSubmitted={() => {
                  void refetch()
                }}
              />

              <div className="grid gap-4 xl:grid-cols-2">
                <Card className="space-y-3 p-4 sm:p-5" variant="subtle">
                  <h2 className="text-lg font-semibold text-[color:var(--text-primary)]">Условия на объекте</h2>
                  <div className="space-y-2 text-sm leading-6 text-[color:var(--text-secondary)]">
                    <p>Объект: {selectedRequest.territoryName}</p>
                    <p>Бригада: {currentUser?.title}</p>
                    <p>Погода: {selectedRequest.fieldVisit.weather}</p>
                    <p>Срок заявки: {formatDate(selectedRequest.targetDate)}</p>
                    <p>Последнее обновление: {formatDate(selectedRequest.updatedAt)}</p>
                  </div>
                </Card>

                <Card className="space-y-3 p-4 sm:p-5" variant="subtle">
                  <h2 className="text-lg font-semibold text-[color:var(--text-primary)]">Оснащение и вложения</h2>
                  <div className="flex flex-wrap gap-2">
                    {selectedRequest.fieldVisit.equipment.map((item) => (
                      <Badge key={item} tone="neutral">
                        {item}
                      </Badge>
                    ))}
                  </div>
                  {selectedRequest.fieldVisit.attachments.length ? (
                    <p className="text-sm text-emerald-800">Загружено файлов: {selectedRequest.fieldVisit.attachments.length}</p>
                  ) : (
                    <p className="text-sm text-amber-800">Фото и вложения по этой заявке еще не загружены.</p>
                  )}
                </Card>
              </div>

              <Card className="space-y-3 p-4 sm:p-5" variant="elevated">
                <h2 className="text-lg font-semibold text-[color:var(--text-primary)]">Последние наблюдения</h2>
                {selectedRequest.fieldVisit.observations.length ? (
                  <div className="space-y-2">
                    {selectedRequest.fieldVisit.observations.slice(0, 3).map((observation) => (
                      <div
                        key={observation}
                        className="rounded-[18px] border border-[color:var(--border-soft)] bg-white px-4 py-3 text-sm leading-6 text-[color:var(--text-secondary)]"
                      >
                        {observation}
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={TestTubeDiagonal}
                    title="Полевые данные еще не поступили"
                    description="После первой передачи наблюдений записи появятся здесь."
                  />
                )}
              </Card>
            </>
          ) : (
            <EmptyState
              icon={MapPinned}
              title="Нет выбранной заявки"
              description="Выберите заявку из очереди, чтобы изменить статус и передать полевые данные."
            />
          )}
        </div>
      </div>
    </div>
  )
}

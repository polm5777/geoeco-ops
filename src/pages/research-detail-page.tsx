import { Sparkles } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

import { useGenerateRequestSummary, useResearchRequest } from '@/hooks/use-geoeco-data'
import { formatCoordinate, formatDate, formatPercent } from '@/shared/lib/format'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { PageHeader } from '@/shared/ui/page-header'
import { PriorityBadge, RequestStatusBadge, ThresholdBadge } from '@/shared/ui/status-badge'
import type { AuditEvent, Metric } from '@/shared/types/domain'

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLowerCase()
}

function uniqueMetrics(metrics: Metric[]) {
  const metricMap = new Map<string, Metric>()

  for (const metric of metrics) {
    metricMap.set(`${normalizeText(metric.label)}|${normalizeText(metric.unit)}`, metric)
  }

  return Array.from(metricMap.values())
}

function uniqueObservations(observations: string[]) {
  const observationMap = new Map<string, string>()

  for (const observation of observations) {
    observationMap.set(normalizeText(observation), observation)
  }

  return Array.from(observationMap.values())
}

function uniqueHistoryEvents(events: AuditEvent[]) {
  const eventMap = new Map<string, AuditEvent>()

  for (const event of events) {
    eventMap.set(`${normalizeText(event.title)}|${normalizeText(event.description)}`, event)
  }

  return Array.from(eventMap.values())
}

export function ResearchDetailPage() {
  const { requestId = '' } = useParams()
  const { data: request } = useResearchRequest(requestId)
  const summaryMutation = useGenerateRequestSummary()

  if (!request) {
    return null
  }

  const metrics = uniqueMetrics(request.fieldVisit.metrics)
  const observations = uniqueObservations(request.fieldVisit.observations)
  const historyEvents = uniqueHistoryEvents(request.history)

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow={request.id}
        title={request.title}
        actions={
          <Button asChild variant="secondary">
            <Link to="/requests">Назад к реестру</Link>
          </Button>
        }
      />

      <Card className="space-y-4 p-4 sm:p-6" variant="elevated">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[color:var(--accent-600)]">
              <Sparkles className="h-4 w-4" />
              ИИ-сводка
            </div>
            <h2 className="text-xl font-semibold text-[color:var(--text-primary)]">Краткий вывод по исследованию</h2>
          </div>
          <Button
            className="w-full sm:w-auto"
            disabled={summaryMutation.isPending}
            type="button"
            variant="secondary"
            onClick={() => summaryMutation.mutate(request.id)}
          >
            {summaryMutation.isPending ? 'Формируем...' : 'Сформировать сводку'}
          </Button>
        </div>

        {summaryMutation.isError ? (
          <div className="rounded-[18px] border border-rose-200 bg-rose-50/70 px-4 py-3 text-sm text-rose-700">
            {summaryMutation.error instanceof Error
              ? summaryMutation.error.message
              : 'Не удалось получить ИИ-сводку.'}
          </div>
        ) : null}

        {summaryMutation.data ? (
          <div className="space-y-3">
            <div className="rounded-[18px] border border-[color:var(--border-soft)] bg-[color:var(--surface-muted)] px-4 py-4 text-sm leading-7 text-[color:var(--text-secondary)] whitespace-pre-line">
              {summaryMutation.data.summary}
            </div>
            <p className="text-xs text-[color:var(--text-muted)]">
              Сгенерировано {formatDate(summaryMutation.data.generatedAt)} · модель {summaryMutation.data.model}
            </p>
          </div>
        ) : (
          <div className="rounded-[18px] border border-dashed border-[color:var(--border-soft)] bg-white px-4 py-3 text-sm text-[color:var(--text-secondary)]">
            Сводка формируется по текущим полевым данным, наблюдениям, метрикам, статусу и истории заявки.
          </div>
        )}
      </Card>

      <div className="grid gap-4 sm:gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="space-y-5 p-4 sm:p-6" variant="elevated">
          <div className="flex flex-wrap gap-2">
            <RequestStatusBadge status={request.status} />
            <PriorityBadge priority={request.priority} />
            <Badge tone="emerald">Прогресс {formatPercent(request.fieldVisit.progress)}</Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-4" variant="subtle">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--text-muted)]">Координаты</p>
              <p className="mt-3 text-sm text-[color:var(--text-secondary)]">
                {formatCoordinate(request.coordinates.lat)}, {formatCoordinate(request.coordinates.lng)}
              </p>
            </Card>
            <Card className="p-4" variant="subtle">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--text-muted)]">Риск</p>
              <p className="mt-3 text-sm text-[color:var(--text-secondary)]">{request.riskIndex}%</p>
            </Card>
            <Card className="p-4" variant="subtle">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--text-muted)]">Эконагрузка</p>
              <p className="mt-3 text-sm text-[color:var(--text-secondary)]">{request.ecologicalPressure}%</p>
            </Card>
            <Card className="p-4" variant="subtle">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--text-muted)]">Обновлено</p>
              <p className="mt-3 text-sm text-[color:var(--text-secondary)]">{formatDate(request.updatedAt)}</p>
            </Card>
          </div>

          <div>
            <p className="text-sm font-semibold text-[color:var(--text-primary)]">Комментарий руководителя</p>
            <p className="mt-2 text-sm leading-7 text-[color:var(--text-secondary)]">{request.comment}</p>
          </div>

          {request.additionalInstructions.length ? (
            <div className="grid gap-3 md:grid-cols-2">
              {request.additionalInstructions.map((instruction) => (
                <div
                  key={instruction}
                  className="rounded-[var(--radius-lg)] border border-dashed border-[color:var(--border-soft)] px-4 py-3 text-sm text-[color:var(--text-secondary)]"
                >
                  {instruction}
                </div>
              ))}
            </div>
          ) : null}
        </Card>

        <Card className="space-y-4 p-4 sm:p-6" variant="elevated">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[color:var(--accent-600)]">Метрики</p>
            <h2 className="mt-2 text-xl font-semibold text-[color:var(--text-primary)]">Полевые метрики и наблюдения</h2>
          </div>
          <div className="space-y-3">
            {metrics.map((metric) => (
              <Card key={metric.id} className="p-4" variant="subtle">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-[color:var(--text-primary)]">{metric.label}</p>
                    <div className="mt-2">
                      <ThresholdBadge threshold={metric.threshold} />
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xl font-semibold text-[color:var(--text-primary)]">
                      {metric.value} {metric.unit}
                    </p>
                    <p className="text-xs text-[color:var(--text-muted)]">Изменение {metric.delta}%</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 sm:gap-5 xl:grid-cols-[1fr_0.95fr]">
        <Card className="space-y-4 p-4 sm:p-6" variant="elevated">
          <h2 className="text-xl font-semibold text-[color:var(--text-primary)]">Полевые наблюдения</h2>
          {observations.map((observation) => (
            <Card key={observation} className="p-4 text-sm leading-7 text-[color:var(--text-secondary)]" variant="subtle">
              {observation}
            </Card>
          ))}
        </Card>

        <Card className="space-y-4 p-4 sm:p-6" variant="elevated">
          <h2 className="text-xl font-semibold text-[color:var(--text-primary)]">История изменений</h2>
          <div className="space-y-4">
            {historyEvents.map((event) => (
              <div key={event.id} className="relative border-l border-[color:var(--border-soft)] pl-5">
                <div className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full bg-[color:var(--accent-500)]" />
                <p className="font-semibold text-[color:var(--text-primary)]">{event.title}</p>
                <p className="text-xs text-[color:var(--text-muted)]">{formatDate(event.createdAt)}</p>
                <p className="mt-1 text-sm text-[color:var(--text-secondary)]">{event.description}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="space-y-4 p-4 sm:p-6" variant="elevated">
        <h2 className="text-xl font-semibold text-[color:var(--text-primary)]">Фотографии с объекта</h2>
        {request.fieldVisit.attachments.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {request.fieldVisit.attachments.map((attachment) => (
              <a
                key={attachment.id}
                className="overflow-hidden rounded-[20px] border border-[color:var(--border-soft)] bg-white"
                href={attachment.url}
                rel="noreferrer"
                target="_blank"
              >
                <img alt={attachment.name} className="h-48 w-full object-cover" src={attachment.url} />
                <div className="px-4 py-3 text-sm text-[color:var(--text-secondary)]">{attachment.name}</div>
              </a>
            ))}
          </div>
        ) : (
          <div className="rounded-[18px] border border-dashed border-amber-200 bg-amber-50/60 px-4 py-3 text-sm text-amber-800">
            По этой заявке пока нет загруженных фотографий.
          </div>
        )}
      </Card>
    </div>
  )
}

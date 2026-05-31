import ReactECharts from 'echarts-for-react'

import { useReports, useResearchRequests } from '@/hooks/use-geoeco-data'
import { contaminationRiskLabels, formatDate, reportStatusLabels } from '@/shared/lib/format'
import {
  chartAxisStyle,
  chartGrid,
  chartPalette,
  chartSplitLine,
  chartTooltip,
} from '@/shared/theme/chart-theme'
import { Card } from '@/shared/ui/card'
import { EmptyState } from '@/shared/ui/empty-state'
import { PageHeader } from '@/shared/ui/page-header'
import { RequestStatusBadge } from '@/shared/ui/status-badge'
import { StatCard } from '@/shared/ui/stat-card'
import { AlertTriangle, ClipboardList, FileClock, FileSearch2 } from 'lucide-react'

export function AnalyticsPage() {
  const { data: reports = [] } = useReports()
  const { data: requests = [] } = useResearchRequests()

  const requestsOnReview = requests.filter((request) => request.status === 'review')
  const draftReports = reports.filter((report) => report.status === 'draft')
  const issuedReports = reports.filter((report) => report.status === 'issued')
  const highRiskReports = reports.filter((report) => report.contaminationRisk === 'high')

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Анализ" title="Риски по объектам и очередь аналитики" />

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          hint="нужны выводы аналитика"
          icon={ClipboardList}
          label="На проверке"
          tone="warning"
          value={String(requestsOnReview.length)}
        />
        <StatCard
          hint="подготовка выводов"
          icon={FileClock}
          label="Черновики отчетов"
          tone="info"
          value={String(draftReports.length)}
        />
        <StatCard
          hint="зоны повышенного внимания"
          icon={AlertTriangle}
          label="Высокий риск"
          tone="danger"
          value={String(highRiskReports.length)}
        />
        <StatCard
          hint="ожидают передачи руководителю"
          icon={FileSearch2}
          label="Выпущено"
          tone="success"
          value={String(issuedReports.length)}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_0.92fr]">
        <Card className="space-y-4 p-5" variant="elevated">
          <div className="space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--accent-600)]">
              Риск
            </p>
            <h2 className="text-lg font-semibold text-[color:var(--text-primary)]">Риск по отчетам</h2>
          </div>
          <ReactECharts
            option={{
              tooltip: chartTooltip,
              grid: chartGrid,
              xAxis: {
                ...chartAxisStyle,
                type: 'category',
                data: reports.map((report) => report.requestNumber),
              },
              yAxis: {
                ...chartAxisStyle,
                ...chartSplitLine,
                type: 'value',
              },
              series: [
                {
                  type: 'bar',
                  barWidth: 28,
                  data: reports.map((report) =>
                    report.contaminationRisk === 'high' ? 85 : report.contaminationRisk === 'medium' ? 56 : 24,
                  ),
                  itemStyle: {
                    borderRadius: [10, 10, 0, 0],
                    color: ({ dataIndex }: { dataIndex: number }) =>
                      reports[dataIndex]?.contaminationRisk === 'high'
                        ? '#d33f49'
                        : reports[dataIndex]?.contaminationRisk === 'medium'
                          ? '#c58b2a'
                          : '#27826e',
                  },
                },
              ],
            }}
            style={{ height: 280 }}
          />
        </Card>

        <Card className="space-y-4 p-5" variant="elevated">
          <div className="space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--accent-600)]">
              Очередь
            </p>
            <h2 className="text-lg font-semibold text-[color:var(--text-primary)]">Материалы на проверке</h2>
          </div>

          {requestsOnReview.length ? (
            <div className="space-y-2">
              {requestsOnReview.map((request) => (
                <div key={request.id} className="rounded-[18px] border border-[color:var(--border-soft)] bg-white px-4 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[color:var(--text-primary)]">{request.title}</p>
                      <p className="text-sm text-[color:var(--text-muted)]">{request.territoryName}</p>
                    </div>
                    <RequestStatusBadge status={request.status} />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm text-[color:var(--text-secondary)]">
                    <span>Риск {request.riskIndex}%</span>
                    <span>{formatDate(request.updatedAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="Очередь на проверке пуста"
              description="Когда полевые материалы будут переданы в анализ, они появятся здесь."
            />
          )}
        </Card>
      </div>

      <Card className="space-y-4 p-5" variant="elevated">
        <div className="space-y-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--accent-600)]">
            Реестр
          </p>
          <h2 className="text-lg font-semibold text-[color:var(--text-primary)]">Отчеты в работе</h2>
        </div>

        <div className="grid gap-2">
          {reports.map((report, index) => (
            <div
              key={report.id}
              className="grid gap-2 rounded-[18px] border border-[color:var(--border-soft)] bg-white px-4 py-3 md:grid-cols-[minmax(0,1fr)_120px_120px_150px]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: chartPalette[index % chartPalette.length] }}
                  />
                  <p className="truncate font-semibold text-[color:var(--text-primary)]">{report.title}</p>
                </div>
                <p className="mt-1 text-sm text-[color:var(--text-muted)]">{report.requestNumber}</p>
              </div>
              <div className="text-sm text-[color:var(--text-secondary)]">{reportStatusLabels[report.status]}</div>
              <div className="text-sm text-[color:var(--text-secondary)]">
                {contaminationRiskLabels[report.contaminationRisk]}
              </div>
              <div className="text-sm text-[color:var(--text-secondary)]">{formatDate(report.generatedAt)}</div>
            </div>
          ))}
        </div>

        {draftReports.length ? (
          <div className="rounded-[18px] border border-dashed border-amber-200 bg-amber-50/60 px-4 py-3 text-sm text-amber-800">
            В черновиках сейчас {draftReports.length} отчетов. Проверьте выводы и рекомендации перед выпуском.
          </div>
        ) : null}

        {highRiskReports.length ? (
          <div className="rounded-[18px] border border-dashed border-rose-200 bg-rose-50/60 px-4 py-3 text-sm text-rose-800">
            По {highRiskReports.length} отчетам зафиксирован высокий риск. Их стоит держать в верхней части очереди.
          </div>
        ) : null}
      </Card>
    </div>
  )
}

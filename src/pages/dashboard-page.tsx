import { AlertTriangle, ClipboardList, FileClock, Flag, MapPinned, Route, TestTubeDiagonal, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import ReactECharts from 'echarts-for-react'

import { useCurrentUser } from '@/hooks/use-current-user'
import { useCrewTeams, useDashboardSnapshot, useReports, useResearchRequests } from '@/hooks/use-geoeco-data'
import {
  contaminationRiskLabels,
  formatCompactDate,
  formatDate,
  formatPercent,
  reportStatusLabels,
  roleLabels,
} from '@/shared/lib/format'
import {
  chartAxisStyle,
  chartGrid,
  chartPalette,
  chartSplitLine,
  chartTooltip,
} from '@/shared/theme/chart-theme'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { EmptyState } from '@/shared/ui/empty-state'
import { PageHeader } from '@/shared/ui/page-header'
import { PriorityBadge, RequestStatusBadge } from '@/shared/ui/status-badge'
import { StatCard } from '@/shared/ui/stat-card'

const activeStatuses = new Set(['scheduled', 'in_progress', 'review'])

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--accent-600)]">
        {eyebrow}
      </p>
      <h2 className="text-lg font-semibold text-[color:var(--text-primary)]">{title}</h2>
    </div>
  )
}

export function DashboardPage() {
  const { currentUser } = useCurrentUser()
  const { data: snapshot } = useDashboardSnapshot()
  const { data: requests = [] } = useResearchRequests()
  const { data: reports = [] } = useReports()
  const { data: crews = [] } = useCrewTeams()

  if (!currentUser) {
    return null
  }

  const now = new Date()
  const overdueRequests = requests.filter(
    (request) => activeStatuses.has(request.status) && new Date(request.targetDate).getTime() < now.getTime(),
  )
  const reviewRequests = requests.filter((request) => request.status === 'review')
  const criticalRequests = [...requests]
    .filter((request) => activeStatuses.has(request.status) || request.status === 'completed')
    .sort((left, right) => right.riskIndex - left.riskIndex)
    .slice(0, 5)
  const reportQueue = reports.filter((report) => report.status === 'draft' || report.status === 'issued')

  if (currentUser.role === 'director') {
    const crewLoad = crews
      .map((crew) => {
        const assigned = requests.filter(
          (request) => request.crewTeamId === crew.id && !['archived', 'completed'].includes(request.status),
        )
        const inField = assigned.filter((request) => request.fieldVisit.status === 'active')

        return {
          ...crew,
          assignedCount: assigned.length,
          activeCount: inField.length,
        }
      })
      .sort((left, right) => right.assignedCount - left.assignedCount)

    const unassignedCount = requests.filter((request) => !request.crewTeamId).length

    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow={roleLabels[currentUser.role]}
          title="Портфель исследований и контроль выездов"
          actions={
            <>
              <Button asChild variant="secondary">
                <Link to="/map">Карта объектов</Link>
              </Button>
              <Button asChild>
                <Link to="/requests/new">Новая заявка</Link>
              </Button>
            </>
          }
        />

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            hint={`${requests.filter((request) => activeStatuses.has(request.status)).length} активных контуров`}
            icon={Route}
            label="Активные выезды"
            tone="info"
            value={String(requests.filter((request) => request.fieldVisit.status === 'active').length)}
          />
          <StatCard
            hint="нужны решения по срокам"
            icon={AlertTriangle}
            label="Просрочено"
            tone="danger"
            value={String(overdueRequests.length)}
          />
          <StatCard
            hint="ожидают материалов или замечаний"
            icon={ClipboardList}
            label="На проверке"
            tone="warning"
            value={String(reviewRequests.length)}
          />
          <StatCard
            hint={`${unassignedCount} без назначенной бригады`}
            icon={FileClock}
            label="Отчеты в работе"
            tone="neutral"
            value={String(reportQueue.length)}
          />
        </div>

        <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <Card className="space-y-4 p-5" variant="elevated">
            <SectionHeading eyebrow="Контроль" title="Риски и просрочки" />
            <div className="space-y-2">
              {criticalRequests.map((request) => (
                <div
                  key={request.id}
                  className="grid gap-2 rounded-[18px] border border-[color:var(--border-soft)] bg-[color:var(--surface-muted)] px-4 py-3 md:grid-cols-[minmax(0,1fr)_130px_110px]"
                >
                  <div className="min-w-0">
                    <Link className="block truncate font-semibold text-[color:var(--text-primary)] hover:text-[color:var(--accent-600)]" to={`/studies/${request.id}`}>
                      {request.title}
                    </Link>
                    <p className="truncate text-sm text-[color:var(--text-muted)]">{request.territoryName}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <PriorityBadge priority={request.priority} />
                    <RequestStatusBadge status={request.status} />
                  </div>
                  <div className="text-sm">
                    <p className={request.riskIndex >= 75 ? 'font-semibold text-rose-700' : 'font-medium text-slate-700'}>
                      Риск {request.riskIndex}%
                    </p>
                    <p className="text-[color:var(--text-muted)]">Срок {formatCompactDate(request.targetDate)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-4 p-5" variant="elevated">
            <SectionHeading eyebrow="Бригады" title="Загрузка команд" />
            <div className="space-y-2">
              {crewLoad.map((crew) => (
                <div
                  key={crew.id}
                  className="grid gap-2 rounded-[18px] border border-[color:var(--border-soft)] bg-white px-4 py-3 md:grid-cols-[minmax(0,1fr)_100px_100px]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[color:var(--text-primary)]">{crew.label}</p>
                    <p className="truncate text-sm text-[color:var(--text-muted)]">{crew.region}</p>
                  </div>
                  <div className="text-sm">
                    <p className="font-medium text-[color:var(--text-primary)]">{crew.assignedCount} задач</p>
                    <p className="text-[color:var(--text-muted)]">готовность {crew.readiness}%</p>
                  </div>
                  <div className="text-sm">
                    <p className="font-medium text-[color:var(--text-primary)]">{crew.activeCount} в поле</p>
                    <p className="text-[color:var(--text-muted)]">{crew.members.length} сотрудников</p>
                  </div>
                </div>
              ))}
            </div>

            {unassignedCount === 0 ? (
              <div className="rounded-[18px] border border-dashed border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm text-emerald-800">
                Неназначенных заявок нет.
              </div>
            ) : (
              <div className="rounded-[18px] border border-dashed border-amber-200 bg-amber-50/60 px-4 py-3 text-sm text-amber-800">
                Есть {unassignedCount} заявок без назначенной бригады.
              </div>
            )}
          </Card>
        </div>

        <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
          <Card className="space-y-4 p-5" variant="elevated">
            <SectionHeading eyebrow="Отчеты" title="Очередь согласования" />
            <div className="space-y-2">
              {reportQueue.map((report) => (
                <div key={report.id} className="rounded-[18px] border border-[color:var(--border-soft)] bg-white px-4 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[color:var(--text-primary)]">{report.title}</p>
                      <p className="text-sm text-[color:var(--text-muted)]">{report.requestNumber}</p>
                    </div>
                    <Badge tone={report.status === 'draft' ? 'amber' : 'cyan'}>{reportStatusLabels[report.status]}</Badge>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[color:var(--text-secondary)]">{report.executiveSummary}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-4 p-5" variant="elevated">
            <SectionHeading eyebrow="Исполнение" title="Закрытие выездов по неделям" />
            <ReactECharts
              option={{
                tooltip: chartTooltip,
                grid: chartGrid,
                xAxis: {
                  ...chartAxisStyle,
                  type: 'category',
                  data: snapshot?.completionTrend.map((point) => point.label) ?? [],
                },
                yAxis: {
                  ...chartAxisStyle,
                  ...chartSplitLine,
                  type: 'value',
                },
                series: [
                  {
                    type: 'line',
                    smooth: true,
                    data: snapshot?.completionTrend.map((point) => point.value) ?? [],
                    lineStyle: { color: chartPalette[0], width: 2.5 },
                    areaStyle: {
                      color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                          { offset: 0, color: 'rgba(15,124,114,0.18)' },
                          { offset: 1, color: 'rgba(15,124,114,0.02)' },
                        ],
                      },
                    },
                    itemStyle: { color: chartPalette[0] },
                    symbolSize: 7,
                  },
                ],
              }}
              style={{ height: 280 }}
            />
          </Card>
        </div>
      </div>
    )
  }

  if (currentUser.role === 'field') {
    const currentCrew = crews.find((crew) => crew.label === currentUser.team) ?? null
    const crewRequests = currentCrew
      ? requests.filter(
          (request) => request.crewTeamId === currentCrew.id && ['scheduled', 'in_progress', 'review'].includes(request.status),
        )
      : []
    const activeCrewRequest = crewRequests.find((request) => request.fieldVisit.status === 'active') ?? crewRequests[0] ?? null
    const latestObservations = crewRequests
      .flatMap((request) =>
        request.fieldVisit.observations.slice(0, 1).map((observation) => ({
          requestId: request.id,
          title: request.title,
          observation,
        })),
      )
      .slice(0, 4)

    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow={roleLabels[currentUser.role]}
          title="Контур бригады и текущие выезды"
          actions={
            <>
              <Button asChild variant="secondary">
                <Link to="/map">Карта маршрута</Link>
              </Button>
              <Button asChild>
                <Link to="/field">Открыть полевой ввод</Link>
              </Button>
            </>
          }
        />

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            hint="в очереди бригады"
            icon={ClipboardList}
            label="Задачи"
            tone="neutral"
            value={String(crewRequests.length)}
          />
          <StatCard
            hint="сейчас на маршруте"
            icon={MapPinned}
            label="В поле"
            tone="info"
            value={String(crewRequests.filter((request) => request.fieldVisit.status === 'active').length)}
          />
          <StatCard
            hint="ожидают передачи в аналитику"
            icon={TestTubeDiagonal}
            label="На проверке"
            tone="warning"
            value={String(crewRequests.filter((request) => request.status === 'review').length)}
          />
          <StatCard
            hint="по активным заявкам"
            icon={Flag}
            label="Фото не загружены"
            tone="danger"
            value={String(crewRequests.filter((request) => request.fieldVisit.attachments.length === 0).length)}
          />
        </div>

        <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
          <Card className="space-y-4 p-5" variant="elevated">
            <SectionHeading eyebrow="Очередь" title="Задачи бригады" />
            {crewRequests.length ? (
              <div className="space-y-2">
                {crewRequests.map((request) => (
                  <div key={request.id} className="rounded-[18px] border border-[color:var(--border-soft)] bg-white px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[color:var(--text-primary)]">{request.title}</p>
                        <p className="text-sm text-[color:var(--text-muted)]">{request.territoryName}</p>
                      </div>
                      <RequestStatusBadge status={request.status} />
                    </div>
                    <div className="mt-3 flex items-center justify-between text-sm text-[color:var(--text-secondary)]">
                      <span>Прогресс выезда {formatPercent(request.fieldVisit.progress)}</span>
                      <span>{formatCompactDate(request.updatedAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={ClipboardList}
                title="Для бригады нет активных задач"
                description="Новые выезды появятся после назначения заявок руководителем."
              />
            )}
          </Card>

          <Card className="space-y-4 p-5" variant="elevated">
            <SectionHeading eyebrow="Маршрут" title="Текущий выезд" />
            {activeCrewRequest ? (
              <div className="space-y-3">
                <div className="rounded-[18px] border border-[color:var(--border-soft)] bg-white px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <PriorityBadge priority={activeCrewRequest.priority} />
                    <RequestStatusBadge status={activeCrewRequest.status} />
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-[color:var(--text-primary)]">{activeCrewRequest.title}</h3>
                  <div className="mt-3 grid gap-3 text-sm text-[color:var(--text-secondary)] md:grid-cols-2">
                    <p>Объект: {activeCrewRequest.territoryName}</p>
                    <p>Погода: {activeCrewRequest.fieldVisit.weather}</p>
                    <p>Срок: {formatDate(activeCrewRequest.targetDate)}</p>
                    <p>Последнее обновление: {formatDate(activeCrewRequest.updatedAt)}</p>
                  </div>
                </div>

                <div className="rounded-[18px] border border-[color:var(--border-soft)] bg-[color:var(--surface-muted)] px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-muted)]">
                    Оснащение
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {activeCrewRequest.fieldVisit.equipment.map((item) => (
                      <Badge key={item} tone="neutral">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>

                {activeCrewRequest.fieldVisit.attachments.length === 0 ? (
                  <div className="rounded-[18px] border border-dashed border-amber-200 bg-amber-50/60 px-4 py-3 text-sm text-amber-800">
                    Фото и вложения по текущему выезду еще не загружены.
                  </div>
                ) : null}
              </div>
            ) : (
              <EmptyState
                icon={MapPinned}
                title="Маршрут не сформирован"
                description="Как только бригаде будет назначен выезд, здесь появятся объект, условия и оснащение."
              />
            )}
          </Card>
        </div>

        <Card className="space-y-4 p-5" variant="elevated">
          <SectionHeading eyebrow="Наблюдения" title="Последние записи из поля" />
          {latestObservations.length ? (
            <div className="grid gap-2 md:grid-cols-2">
              {latestObservations.map((item) => (
                <div key={item.requestId} className="rounded-[18px] border border-[color:var(--border-soft)] bg-white px-4 py-3">
                  <p className="font-semibold text-[color:var(--text-primary)]">{item.title}</p>
                  <p className="mt-2 text-sm leading-6 text-[color:var(--text-secondary)]">{item.observation}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={TestTubeDiagonal}
              title="Полевые данные еще не поступили"
              description="После первой передачи наблюдений записи появятся в этом блоке."
            />
          )}
        </Card>
      </div>
    )
  }

  const analystQueue = requests
    .filter((request) => request.status === 'review' || request.status === 'completed')
    .sort((left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime())
  const highRiskReports = reports.filter((report) => report.contaminationRisk === 'high')

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={roleLabels[currentUser.role]}
        title="Риски по объектам и очередь аналитики"
        actions={
          <>
            <Button asChild variant="secondary">
              <Link to="/reports">Реестр отчетов</Link>
            </Button>
            <Button asChild>
              <Link to="/analytics">Полный анализ</Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          hint="материалы ожидают проверки"
          icon={ClipboardList}
          label="На анализе"
          tone="warning"
          value={String(analystQueue.filter((request) => request.status === 'review').length)}
        />
        <StatCard
          hint="нужны выводы и рекомендации"
          icon={FileClock}
          label="Черновики отчетов"
          tone="info"
          value={String(reports.filter((report) => report.status === 'draft').length)}
        />
        <StatCard
          hint="по промежуточным выводам"
          icon={AlertTriangle}
          label="Критичные объекты"
          tone="danger"
          value={String(highRiskReports.length)}
        />
        <StatCard
          hint="готовы к передаче руководителю"
          icon={Users}
          label="Выпущено отчетов"
          tone="success"
          value={String(reports.filter((report) => report.status === 'issued' || report.status === 'accepted').length)}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="space-y-4 p-5" variant="elevated">
          <SectionHeading eyebrow="Риски" title="Риск по объектам" />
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
                    report.contaminationRisk === 'high' ? 85 : report.contaminationRisk === 'medium' ? 58 : 27,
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
          <SectionHeading eyebrow="Очередь" title="Материалы на проверке" />
          <div className="space-y-2">
            {analystQueue.slice(0, 5).map((request) => (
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
                  <span>{formatCompactDate(request.updatedAt)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="space-y-4 p-5" variant="elevated">
        <SectionHeading eyebrow="Отчеты" title="Очередь подготовки и согласования" />
        <div className="grid gap-2">
          {reports.map((report) => (
            <div
              key={report.id}
              className="grid gap-2 rounded-[18px] border border-[color:var(--border-soft)] bg-white px-4 py-3 md:grid-cols-[minmax(0,1fr)_120px_120px_160px]"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-[color:var(--text-primary)]">{report.title}</p>
                <p className="text-sm text-[color:var(--text-muted)]">{report.requestNumber}</p>
              </div>
              <div className="text-sm text-[color:var(--text-secondary)]">{reportStatusLabels[report.status]}</div>
              <div className="text-sm text-[color:var(--text-secondary)]">
                {contaminationRiskLabels[report.contaminationRisk]}
              </div>
              <div className="text-sm text-[color:var(--text-secondary)]">{formatDate(report.generatedAt)}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

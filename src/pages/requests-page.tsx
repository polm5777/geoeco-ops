import type { ColumnDef } from '@tanstack/react-table'
import { CircleAlert, ClipboardList, Filter, Search, Users } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { useCurrentUser } from '@/hooks/use-current-user'
import { useCrewTeams, useResearchRequests } from '@/hooks/use-geoeco-data'
import { formatDate, statusLabels, terrainLabels } from '@/shared/lib/format'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { DataTable } from '@/shared/ui/data-table'
import { EmptyState } from '@/shared/ui/empty-state'
import { Input } from '@/shared/ui/input'
import { PageHeader } from '@/shared/ui/page-header'
import { PriorityBadge, RequestStatusBadge } from '@/shared/ui/status-badge'
import type { ResearchRequest } from '@/shared/types/domain'

const filters = [
  { label: 'Все', value: 'all' },
  { label: 'Черновики', value: 'draft' },
  { label: 'Запланировано', value: 'scheduled' },
  { label: 'В работе', value: 'in_progress' },
  { label: 'Проверка', value: 'review' },
]

export function RequestsPage() {
  const { currentUser } = useCurrentUser()
  const { data: requests = [] } = useResearchRequests()
  const { data: crews = [] } = useCrewTeams()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const deferredSearch = useDeferredValue(search)

  const crewMap = useMemo(() => new Map(crews.map((crew) => [crew.id, crew.label])), [crews])

  const filteredData = useMemo(() => {
    return requests.filter((request) => {
      const matchesStatus = statusFilter === 'all' || request.status === statusFilter
      const haystack = `${request.id} ${request.title} ${request.territoryName} ${request.objective}`.toLowerCase()

      return matchesStatus && haystack.includes(deferredSearch.trim().toLowerCase())
    })
  }, [requests, deferredSearch, statusFilter])

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds])
  const allFilteredSelected = filteredData.length > 0 && filteredData.every((request) => selectedSet.has(request.id))

  const counters = {
    all: requests.length,
    active: requests.filter((request) => ['scheduled', 'in_progress', 'review'].includes(request.status)).length,
    review: requests.filter((request) => request.status === 'review').length,
    unassigned: requests.filter((request) => !request.crewTeamId).length,
  }

  const columns = useMemo<Array<ColumnDef<ResearchRequest>>>(
    () => [
      {
        id: 'select',
        enableSorting: false,
        header: () => (
          <input
            checked={allFilteredSelected}
            className="h-4 w-4 rounded border-slate-300"
            type="checkbox"
            onChange={(event) => {
              if (event.target.checked) {
                setSelectedIds(filteredData.map((request) => request.id))
                return
              }

              setSelectedIds([])
            }}
          />
        ),
        cell: ({ row }) => (
          <input
            checked={selectedSet.has(row.original.id)}
            className="h-4 w-4 rounded border-slate-300"
            type="checkbox"
            onChange={(event) => {
              setSelectedIds((current) =>
                event.target.checked
                  ? [...current, row.original.id]
                  : current.filter((item) => item !== row.original.id),
              )
            }}
          />
        ),
      },
      {
        id: 'request',
        accessorFn: (row) => row.title,
        header: 'Заявка',
        cell: ({ row }) => (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Link
                className="font-semibold text-[color:var(--text-primary)] hover:text-[color:var(--accent-600)]"
                to={`/studies/${row.original.id}`}
              >
                {row.original.title}
              </Link>
              <Badge tone="neutral">{row.original.id}</Badge>
            </div>
            <p className="text-xs text-[color:var(--text-muted)]">
              {row.original.territoryName} · {terrainLabels[row.original.terrainType]}
            </p>
          </div>
        ),
      },
      {
        id: 'crew',
        accessorFn: (row) => crewMap.get(row.crewTeamId) ?? 'Не назначена',
        header: 'Бригада',
        cell: ({ row }) =>
          row.original.crewTeamId ? (
            <div>
              <p className="font-medium text-[color:var(--text-primary)]">
                {crewMap.get(row.original.crewTeamId) ?? 'Не назначена'}
              </p>
              <p className="text-xs text-[color:var(--text-muted)]">{formatDate(row.original.targetDate)}</p>
            </div>
          ) : (
            <Badge tone="rose">Не назначена</Badge>
          ),
      },
      {
        id: 'status',
        accessorFn: (row) => statusLabels[row.status],
        header: 'Статус',
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-2">
            <RequestStatusBadge status={row.original.status} />
            <PriorityBadge priority={row.original.priority} />
          </div>
        ),
      },
      {
        id: 'risk',
        accessorFn: (row) => row.riskIndex,
        header: 'Риск',
        cell: ({ row }) => (
          <div className="min-w-[90px]">
            <p
              className={
                row.original.riskIndex >= 75 ? 'font-semibold text-rose-700' : 'font-medium text-slate-700'
              }
            >
              {row.original.riskIndex}%
            </p>
            <div className="mt-1 h-1.5 rounded-full bg-slate-200">
              <div
                className={
                  row.original.riskIndex >= 75
                    ? 'h-1.5 rounded-full bg-rose-500'
                    : row.original.riskIndex >= 50
                      ? 'h-1.5 rounded-full bg-amber-500'
                      : 'h-1.5 rounded-full bg-emerald-500'
                }
                style={{ width: `${row.original.riskIndex}%` }}
              />
            </div>
          </div>
        ),
      },
      {
        id: 'updatedAt',
        accessorFn: (row) => row.updatedAt,
        header: 'Обновление',
        cell: ({ row }) => (
          <div className="text-sm">
            <p className="font-medium text-[color:var(--text-primary)]">{formatDate(row.original.updatedAt)}</p>
            <p className="text-xs text-[color:var(--text-muted)]">срок {formatDate(row.original.targetDate)}</p>
          </div>
        ),
      },
    ],
    [allFilteredSelected, crewMap, filteredData, selectedSet],
  )

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Заявки"
        title="Реестр заявок и контроль сроков"
        actions={
          currentUser?.role === 'director' ? (
            <Button asChild>
              <Link to="/requests/new">Новая заявка</Link>
            </Button>
          ) : null
        }
      />

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <Card className="px-4 py-3.5" variant="elevated">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[color:var(--text-muted)]">Всего</p>
          <p className="mt-1.5 text-[28px] font-semibold leading-none text-[color:var(--text-primary)]">{counters.all}</p>
        </Card>
        <Card className="px-4 py-3.5" variant="elevated">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[color:var(--text-muted)]">Активные</p>
          <p className="mt-1.5 text-[28px] font-semibold leading-none text-cyan-800">{counters.active}</p>
        </Card>
        <Card className="px-4 py-3.5" variant="elevated">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[color:var(--text-muted)]">На проверке</p>
          <p className="mt-1.5 text-[28px] font-semibold leading-none text-amber-700">{counters.review}</p>
        </Card>
        <Card className="px-4 py-3.5" variant="elevated">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[color:var(--text-muted)]">Без бригады</p>
          <p className="mt-1.5 text-[28px] font-semibold leading-none text-rose-700">{counters.unassigned}</p>
        </Card>
      </div>

      <Card className="space-y-3.5 p-4" variant="elevated">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="grid min-w-0 gap-3 xl:flex-1 xl:grid-cols-[minmax(320px,420px)_minmax(0,1fr)] xl:items-center">
            <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--text-muted)]" />
            <Input
              className="h-11 rounded-[18px] pl-11 pr-4 text-[15px]"
              placeholder="Поиск по номеру, объекту или цели исследования"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            </div>

            <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-[20px] border border-[color:var(--border-soft)] bg-[color:var(--surface-muted)] p-1.5">
              {filters.map((filter) => (
                <button
                  key={filter.value}
                  className={`min-h-8 rounded-[16px] px-4 text-[14px] font-medium leading-none transition ${
                    statusFilter === filter.value
                      ? 'bg-slate-950 text-white shadow-[0_8px_20px_rgba(15,23,42,0.14)]'
                      : 'bg-transparent text-[color:var(--text-secondary)] hover:bg-white hover:text-[color:var(--text-primary)]'
                  }`}
                  onClick={() => setStatusFilter(filter.value)}
                  type="button"
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 xl:justify-end">
            <div className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[18px] border border-[color:var(--border-soft)] bg-white px-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[color:var(--text-secondary)]">
              <Filter className="h-3.5 w-3.5" />
              <span>Выбрано {selectedIds.length}</span>
            </div>

            <Button
              className="h-11 min-w-[122px] justify-center rounded-[18px] px-4"
              disabled={!selectedIds.length}
              size="sm"
              type="button"
              variant="secondary"
            >
              <Users className="h-4 w-4" />
              Назначить
            </Button>
            <Button
              className="h-11 min-w-[118px] justify-center rounded-[18px] px-4"
              disabled={!selectedIds.length}
              size="sm"
              type="button"
              variant="secondary"
            >
              <ClipboardList className="h-4 w-4" />
              Экспорт
            </Button>
            <Button
              className="h-11 min-w-[112px] justify-center rounded-[18px] px-4"
              disabled={!selectedIds.length}
              size="sm"
              type="button"
              variant="secondary"
            >
              <CircleAlert className="h-4 w-4" />
              В архив
            </Button>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filteredData}
          emptyState={
            <EmptyState
              icon={ClipboardList}
              title="По этим условиям заявок нет"
              description="Измените фильтр или очистите поисковый запрос."
            />
          }
          initialPageSize={8}
        />
      </Card>
    </div>
  )
}

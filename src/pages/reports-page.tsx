import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'

import { useReports } from '@/hooks/use-geoeco-data'
import { contaminationRiskLabels, formatDate, reportStatusLabels } from '@/shared/lib/format'
import { Badge } from '@/shared/ui/badge'
import { Card } from '@/shared/ui/card'
import { DataTable } from '@/shared/ui/data-table'
import { PageHeader } from '@/shared/ui/page-header'
import type { Report } from '@/shared/types/domain'

export function ReportsPage() {
  const { data = [] } = useReports()

  const columns = useMemo<Array<ColumnDef<Report>>>(
    () => [
      {
        header: 'Отчет',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-slate-950">{row.original.title}</p>
            <p className="text-xs text-slate-500">{row.original.requestNumber}</p>
          </div>
        ),
      },
      {
        header: 'Статус',
        cell: ({ row }) => (
          <Badge tone={row.original.status === 'accepted' ? 'emerald' : row.original.status === 'issued' ? 'cyan' : 'amber'}>
            {reportStatusLabels[row.original.status]}
          </Badge>
        ),
      },
      {
        header: 'Риск',
        cell: ({ row }) => <span>{contaminationRiskLabels[row.original.contaminationRisk]}</span>,
      },
      {
        header: 'Сформирован',
        cell: ({ row }) => <span className="text-xs text-slate-500">{formatDate(row.original.generatedAt)}</span>,
      },
    ],
    [],
  )

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Отчеты" title="Отчеты, сводки и финальные выводы" />

      <Card className="space-y-5 p-6">
        <DataTable columns={columns} data={data} />
      </Card>
    </div>
  )
}

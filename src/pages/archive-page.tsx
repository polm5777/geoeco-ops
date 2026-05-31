import { useMemo } from 'react'

import { useResearchRequests } from '@/hooks/use-geoeco-data'
import { formatDate } from '@/shared/lib/format'
import { Card } from '@/shared/ui/card'
import { PageHeader } from '@/shared/ui/page-header'

export function ArchivePage() {
  const { data = [] } = useResearchRequests()
  const archived = useMemo(
    () => data.filter((request) => ['archived', 'completed'].includes(request.status)),
    [data],
  )

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Архив" title="История исследований и архивные карточки" />

      <div className="grid gap-5 md:grid-cols-2">
        {archived.map((request) => (
          <Card key={request.id} className="space-y-3 p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{request.id}</p>
            <h3 className="text-lg font-semibold text-slate-950">{request.title}</h3>
            <p className="text-sm leading-7 text-slate-600">{request.objective}</p>
            <p className="text-xs text-slate-400">Закрыт: {formatDate(request.updatedAt)}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}

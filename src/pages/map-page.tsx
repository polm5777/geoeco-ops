import { Link } from 'react-router-dom'
import Map, { Marker, Popup } from 'react-map-gl/maplibre'
import { useState } from 'react'

import { useResearchRequests } from '@/hooks/use-geoeco-data'
import { mapStyle } from '@/shared/lib/map-style'
import { priorityLabels, statusLabels } from '@/shared/lib/format'
import { Badge } from '@/shared/ui/badge'
import { Card } from '@/shared/ui/card'
import { PageHeader } from '@/shared/ui/page-header'

export function MapPage() {
  const { data = [] } = useResearchRequests()
  const [selectedId, setSelectedId] = useState<string | null>(data[0]?.id ?? null)
  const selected = data.find((request) => request.id === selectedId) ?? data[0]

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Карта"
        title="Карта объектов и полевых контуров"
      />

      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr] xl:gap-5">
        <Card className="order-2 max-h-[360px] space-y-3 overflow-y-auto p-3 sm:space-y-4 sm:p-5 xl:order-1 xl:max-h-none">
          {data.map((request) => (
            <button
              key={request.id}
              className={`w-full rounded-[20px] border p-3 text-left transition sm:rounded-[24px] sm:p-4 ${
                request.id === selected?.id
                  ? 'border-teal-200 bg-teal-50/80'
                  : 'border-slate-200 bg-slate-50/60 hover:bg-white'
              }`}
              onClick={() => setSelectedId(request.id)}
              type="button"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="neutral">{statusLabels[request.status]}</Badge>
                <Badge tone={request.priority === 'critical' ? 'rose' : 'cyan'}>{priorityLabels[request.priority]}</Badge>
              </div>
              <h3 className="mt-3 text-base font-semibold text-slate-950">{request.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{request.territoryName}</p>
            </button>
          ))}
        </Card>

        <Card className="order-1 overflow-hidden p-0 xl:order-2">
          <div className="h-[420px] sm:h-[560px]">
            <Map
              attributionControl={false}
              initialViewState={{ latitude: 56.7, longitude: 61.1, zoom: 5.6 }}
              mapStyle={mapStyle as never}
            >
              {data.map((request) => (
                <Marker key={request.id} latitude={request.coordinates.lat} longitude={request.coordinates.lng}>
                  <button
                    className={`flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-white/80 ${
                      request.id === selected?.id ? 'bg-rose-500' : 'bg-teal-500'
                    }`}
                    onClick={() => setSelectedId(request.id)}
                    type="button"
                  />
                </Marker>
              ))}

              {selected ? (
                <Popup
                  anchor="top"
                  closeButton={false}
                  closeOnClick={false}
                  latitude={selected.coordinates.lat}
                  longitude={selected.coordinates.lng}
                  offset={18}
                >
                  <div className="space-y-2 p-1">
                    <p className="text-sm font-semibold text-slate-950">{selected.title}</p>
                    <p className="text-xs text-slate-500">{selected.territoryName}</p>
                    <Link className="text-xs font-semibold text-teal-700" to={`/studies/${selected.id}`}>
                      Открыть карточку исследования
                    </Link>
                  </div>
                </Popup>
              ) : null}
            </Map>
          </div>
        </Card>
      </div>
    </div>
  )
}

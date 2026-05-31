import { Badge } from '@/shared/ui/badge'
import { priorityLabels, statusLabels, thresholdLabels } from '@/shared/lib/format'
import type { RequestPriority, RequestStatus, ThresholdState } from '@/shared/types/domain'

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  const tone =
    status === 'completed'
      ? 'emerald'
      : status === 'review'
        ? 'amber'
        : status === 'in_progress'
          ? 'cyan'
          : status === 'archived'
            ? 'neutral'
            : status === 'draft'
              ? 'neutral'
              : 'teal'

  return <Badge tone={tone}>{statusLabels[status]}</Badge>
}

export function PriorityBadge({ priority }: { priority: RequestPriority }) {
  const tone =
    priority === 'critical' ? 'rose' : priority === 'high' ? 'amber' : priority === 'medium' ? 'cyan' : 'neutral'

  return <Badge tone={tone}>{priorityLabels[priority]}</Badge>
}

export function ThresholdBadge({ threshold }: { threshold: ThresholdState }) {
  const tone = threshold === 'critical' ? 'rose' : threshold === 'attention' ? 'amber' : 'emerald'

  return <Badge tone={tone}>{thresholdLabels[threshold]}</Badge>
}

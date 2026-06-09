import { apiRequest, buildAssetUrl } from '@/services/api-client'
import type {
  Attachment,
  AiRequestSummary,
  BulkAssignRequestsInput,
  CrewTeam,
  DashboardSnapshot,
  FieldUpdateInput,
  NewResearchRequestInput,
  Report,
  ResearchRequest,
  User,
} from '@/shared/types/domain'

type ApiAttachment = {
  id: string
  kind: Attachment['kind']
  fileName: string
  publicUrl: string
  createdAt: string
}

type ApiMetric = {
  id: string
  label: string
  unit: string
  value: number
  threshold: 'normal' | 'attention' | 'critical'
  delta: number
}

type ApiFieldVisit = {
  id: string
  status: 'planned' | 'active' | 'complete'
  plannedAt: string
  startedAt?: string | null
  completedAt?: string | null
  crewTeamId: string
  progress: number
  weather: string
  equipment: string[]
  observations: string[]
  attachments: ApiAttachment[]
  metrics: ApiMetric[]
}

type ApiComment = {
  id: string
  authorId: string
  text: string
  createdAt: string
}

type ApiAuditEvent = {
  id: string
  actorId: string
  title: string
  description: string
  createdAt: string
}

type ApiReport = {
  id: string
  requestId: string
  title: string
  status: 'draft' | 'issued' | 'accepted'
  generatedAt: string
  authorId: string
  contaminationRisk: 'normal' | 'attention' | 'critical'
  executiveSummary: string
  recommendations: string[]
  keyFindings: Array<{
    label: string
    value: number
    unit: string
  }>
}

type ApiCrewTeam = CrewTeam

type ApiResearchRequest = {
  id: string
  number: string
  title: string
  territoryName: string
  lat: number
  lng: number
  areaKm2: number
  terrainType: ResearchRequest['terrainType']
  goal: ResearchRequest['goal']
  objective: string
  priority: ResearchRequest['priority']
  status: ResearchRequest['status']
  requesterId: string
  crewTeamId?: string | null
  targetDate: string
  createdAt: string
  updatedAt: string
  riskIndex: number
  ecologicalPressure: number
  comment: string
  additionalInstructions: string[]
  tags: string[]
  fieldVisit?: ApiFieldVisit | null
  comments: ApiComment[]
  history: ApiAuditEvent[]
  report?: ApiReport | null
  attachments: ApiAttachment[]
}

function mapAttachment(attachment: ApiAttachment): Attachment {
  return {
    id: attachment.id,
    kind: attachment.kind,
    name: attachment.fileName,
    url: buildAssetUrl(attachment.publicUrl),
    createdAt: attachment.createdAt,
  }
}

function mapReportRisk(risk: ApiReport['contaminationRisk']): Report['contaminationRisk'] {
  if (risk === 'critical') {
    return 'high'
  }

  if (risk === 'attention') {
    return 'medium'
  }

  return 'low'
}

function mapReport(report: ApiReport, request: ApiResearchRequest): Report {
  return {
    id: report.id,
    requestId: report.requestId,
    requestNumber: request.number,
    requestTitle: request.title,
    title: report.title,
    status: report.status,
    generatedAt: report.generatedAt,
    authorId: report.authorId,
    contaminationRisk: mapReportRisk(report.contaminationRisk),
    executiveSummary: report.executiveSummary,
    recommendations: report.recommendations,
    keyFindings: report.keyFindings,
  }
}

function createFallbackFieldVisit(request: ApiResearchRequest): ResearchRequest['fieldVisit'] {
  return {
    id: `visit-${request.number}`,
    status: 'planned',
    plannedAt: request.targetDate,
    crewTeamId: request.crewTeamId ?? '',
    progress: 0,
    weather: 'Не указано',
    equipment: [],
    observations: [],
    metrics: [],
    attachments: [],
  }
}

function mapRequest(request: ApiResearchRequest): ResearchRequest {
  const fieldVisit = request.fieldVisit

  return {
    id: request.number,
    title: request.title,
    territoryName: request.territoryName,
    coordinates: {
      lat: request.lat,
      lng: request.lng,
    },
    areaKm2: request.areaKm2,
    terrainType: request.terrainType,
    goal: request.goal,
    objective: request.objective,
    priority: request.priority,
    status: request.status,
    requesterId: request.requesterId,
    crewTeamId: request.crewTeamId ?? '',
    targetDate: request.targetDate,
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
    riskIndex: request.riskIndex,
    ecologicalPressure: request.ecologicalPressure,
    comment: request.comment,
    additionalInstructions: Array.isArray(request.additionalInstructions) ? request.additionalInstructions : [],
    tags: Array.isArray(request.tags) ? request.tags : [],
    fieldVisit: fieldVisit
      ? {
          id: fieldVisit.id,
          status: fieldVisit.status,
          plannedAt: fieldVisit.plannedAt,
          startedAt: fieldVisit.startedAt ?? undefined,
          completedAt: fieldVisit.completedAt ?? undefined,
          crewTeamId: fieldVisit.crewTeamId,
          progress: fieldVisit.progress,
          weather: fieldVisit.weather,
          equipment: Array.isArray(fieldVisit.equipment) ? fieldVisit.equipment : [],
          observations: Array.isArray(fieldVisit.observations) ? fieldVisit.observations : [],
          attachments: fieldVisit.attachments.map(mapAttachment),
          metrics: fieldVisit.metrics.map((metric) => ({
            id: metric.id,
            label: metric.label,
            unit: metric.unit,
            value: metric.value,
            threshold: metric.threshold,
            delta: metric.delta,
          })),
        }
      : createFallbackFieldVisit(request),
    comments: request.comments,
    history: request.history,
    reportId: request.report?.id,
  }
}

function buildDashboardSnapshot(requests: ResearchRequest[]): DashboardSnapshot {
  const activeStatuses = new Set(['scheduled', 'in_progress', 'review'])
  const activeMissions = requests.filter((request) => activeStatuses.has(request.status)).length
  const averageCompletion = requests.length
    ? requests.reduce((acc, request) => acc + request.fieldVisit.progress, 0) / requests.length
    : 0

  return {
    totalRequests: requests.length,
    activeMissions,
    averageCompletion,
    criticalAlerts: requests.filter((request) => request.priority === 'critical').length,
    completionTrend: [
      { label: 'Пн', value: 36 },
      { label: 'Вт', value: 48 },
      { label: 'Ср', value: 54 },
      { label: 'Чт', value: 62 },
      { label: 'Пт', value: 73 },
      { label: 'Сб', value: 68 },
      { label: 'Вс', value: 81 },
    ],
    statusDistribution: [
      { label: 'В работе', value: requests.filter((item) => item.status === 'in_progress').length },
      { label: 'Запланировано', value: requests.filter((item) => item.status === 'scheduled').length },
      { label: 'Проверка', value: requests.filter((item) => item.status === 'review').length },
      { label: 'Завершено', value: requests.filter((item) => item.status === 'completed').length },
    ],
    priorityDistribution: [
      { label: 'Критический', value: requests.filter((item) => item.priority === 'critical').length },
      { label: 'Высокий', value: requests.filter((item) => item.priority === 'high').length },
      { label: 'Средний', value: requests.filter((item) => item.priority === 'medium').length },
      { label: 'Низкий', value: requests.filter((item) => item.priority === 'low').length },
    ],
    recentRequests: [...requests]
      .sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt))
      .slice(0, 4),
  }
}

export const geoecoService = {
  async getDashboardSnapshot() {
    const requests = await this.listRequests()
    return buildDashboardSnapshot(requests)
  },

  async listRequests() {
    const requests = await apiRequest<ApiResearchRequest[]>('/requests')
    return requests.map(mapRequest)
  },

  async getRequestById(requestId: string) {
    const request = await apiRequest<ApiResearchRequest>(`/requests/${requestId}`)
    return mapRequest(request)
  },

  async createRequest(input: NewResearchRequestInput) {
    const created = await apiRequest<ApiResearchRequest>('/requests', {
      method: 'POST',
      body: JSON.stringify({
        title: input.title,
        territoryName: input.territoryName,
        lat: input.coordinates.lat,
        lng: input.coordinates.lng,
        areaKm2: input.areaKm2,
        terrainType: input.terrainType,
        goal: input.goal,
        objective: input.objective,
        priority: input.priority,
        crewTeamId: input.crewTeamId,
        comment: input.comment,
        additionalInstructions: input.additionalInstructions,
        tags: [],
      }),
    })

    return this.getRequestById(created.number)
  },

  async submitFieldUpdate(input: FieldUpdateInput) {
    await apiRequest(`/requests/${input.requestId}/field-update`, {
      method: 'PATCH',
      body: JSON.stringify({
        status: input.status,
        progress: input.progress,
        observation: input.observation,
        metricLabel: input.metric.label,
        metricUnit: input.metric.unit,
        metricValue: input.metric.value,
        metricThreshold: input.metric.threshold,
      }),
    })

    return this.getRequestById(input.requestId)
  },

  async assignRequestsToCrew(input: BulkAssignRequestsInput) {
    const requests = await apiRequest<ApiResearchRequest[]>('/requests/bulk/assign', {
      method: 'PATCH',
      body: JSON.stringify(input),
    })

    return requests.map(mapRequest)
  },

  async archiveRequests(requestIds: string[]) {
    const requests = await apiRequest<ApiResearchRequest[]>('/requests/bulk/archive', {
      method: 'PATCH',
      body: JSON.stringify({ requestIds }),
    })

    return requests.map(mapRequest)
  },

  async uploadRequestPhoto(requestId: string, file: File) {
    const formData = new FormData()
    formData.append('file', file)

    await apiRequest(`/uploads/requests/${requestId}/photo`, {
      method: 'POST',
      body: formData,
    })

    return this.getRequestById(requestId)
  },

  async generateRequestSummary(requestId: string) {
    return apiRequest<AiRequestSummary>(`/ai/requests/${requestId}/summary`, {
      method: 'POST',
    })
  },

  async listReports() {
    const requests = await apiRequest<ApiResearchRequest[]>('/requests')
    return requests
      .filter((request): request is ApiResearchRequest & { report: ApiReport } => Boolean(request.report))
      .map((request) => mapReport(request.report, request))
  },

  async listUsers() {
    return apiRequest<User[]>('/users')
  },

  async listCrewTeams() {
    return apiRequest<ApiCrewTeam[]>('/crew-teams')
  },
}

export type GeoecoService = {
  getDashboardSnapshot: () => Promise<DashboardSnapshot>
  listRequests: () => Promise<ResearchRequest[]>
  getRequestById: (requestId: string) => Promise<ResearchRequest>
  createRequest: (input: NewResearchRequestInput) => Promise<ResearchRequest>
  submitFieldUpdate: (input: FieldUpdateInput) => Promise<ResearchRequest>
  assignRequestsToCrew: (input: BulkAssignRequestsInput) => Promise<ResearchRequest[]>
  archiveRequests: (requestIds: string[]) => Promise<ResearchRequest[]>
  uploadRequestPhoto: (requestId: string, file: File) => Promise<ResearchRequest>
  generateRequestSummary: (requestId: string) => Promise<AiRequestSummary>
  listReports: () => Promise<Report[]>
  listUsers: () => Promise<User[]>
  listCrewTeams: () => Promise<CrewTeam[]>
}

export type UserRole = 'director' | 'field' | 'analyst'

export type RequestPriority = 'critical' | 'high' | 'medium' | 'low'
export type RequestStatus =
  | 'draft'
  | 'scheduled'
  | 'in_progress'
  | 'review'
  | 'completed'
  | 'archived'

export type TerrainType =
  | 'wetland'
  | 'industrial'
  | 'forest'
  | 'coastal'
  | 'urban'
  | 'agricultural'

export type ResearchGoal =
  | 'baseline'
  | 'contamination'
  | 'water_control'
  | 'soil_recovery'
  | 'impact_assessment'

export type ThresholdState = 'normal' | 'attention' | 'critical'
export type ReportStatus = 'draft' | 'issued' | 'accepted'

export interface Coordinates {
  lat: number
  lng: number
}

export interface User {
  id: string
  username: string
  name: string
  role: UserRole
  title: string
  team: string
  avatar: string
  email: string
  location: string
  status: 'online' | 'field' | 'offline'
}

export interface AuthAccount {
  userId: string
  username: string
  password: string
}

export interface CrewTeam {
  id: string
  label: string
  region: string
  readiness: number
  members: string[]
  transport: string[]
}

export interface Attachment {
  id: string
  name: string
  kind: 'photo' | 'document' | 'sample'
  url: string
  createdAt: string
}

export interface Comment {
  id: string
  authorId: string
  text: string
  createdAt: string
}

export interface Metric {
  id: string
  label: string
  unit: string
  value: number
  threshold: ThresholdState
  delta: number
}

export interface AuditEvent {
  id: string
  title: string
  actorId: string
  createdAt: string
  description: string
}

export interface FieldVisit {
  id: string
  status: 'planned' | 'active' | 'complete'
  plannedAt: string
  startedAt?: string
  completedAt?: string
  crewTeamId: string
  progress: number
  weather: string
  equipment: string[]
  observations: string[]
  metrics: Metric[]
  attachments: Attachment[]
}

export interface ResearchRequest {
  id: string
  title: string
  territoryName: string
  coordinates: Coordinates
  areaKm2: number
  terrainType: TerrainType
  goal: ResearchGoal
  objective: string
  priority: RequestPriority
  status: RequestStatus
  requesterId: string
  crewTeamId: string
  targetDate: string
  createdAt: string
  updatedAt: string
  riskIndex: number
  ecologicalPressure: number
  comment: string
  additionalInstructions: string[]
  tags: string[]
  fieldVisit: FieldVisit
  comments: Comment[]
  history: AuditEvent[]
  reportId?: string
}

export interface Report {
  id: string
  requestId: string
  requestNumber: string
  requestTitle: string
  title: string
  status: ReportStatus
  generatedAt: string
  authorId: string
  contaminationRisk: 'low' | 'medium' | 'high'
  executiveSummary: string
  recommendations: string[]
  keyFindings: Array<{
    label: string
    value: number
    unit: string
  }>
}

export interface DashboardSnapshot {
  totalRequests: number
  activeMissions: number
  averageCompletion: number
  criticalAlerts: number
  completionTrend: Array<{
    label: string
    value: number
  }>
  statusDistribution: Array<{
    label: string
    value: number
  }>
  priorityDistribution: Array<{
    label: string
    value: number
  }>
  recentRequests: ResearchRequest[]
}

export interface AiRequestSummary {
  summary: string
  model: string
  generatedAt: string
}

export interface NewResearchRequestInput {
  title: string
  territoryName: string
  coordinates: Coordinates
  areaKm2: number
  terrainType: TerrainType
  goal: ResearchGoal
  objective: string
  priority: RequestPriority
  crewTeamId: string
  comment: string
  additionalInstructions: string[]
}

export interface FieldMetricInput {
  label: string
  unit: string
  value: number
  threshold: ThresholdState
}

export interface FieldUpdateInput {
  requestId: string
  status: Extract<RequestStatus, 'scheduled' | 'in_progress' | 'review' | 'completed'>
  progress: number
  observation: string
  metric: FieldMetricInput
  actorId: string
}

export interface BulkAssignRequestsInput {
  requestIds: string[]
  crewTeamId: string
}

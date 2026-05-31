export const USER_ROLES = ['director', 'field', 'analyst'] as const
export type UserRole = (typeof USER_ROLES)[number]

export const PRESENCE_STATUSES = ['online', 'field', 'offline'] as const
export type PresenceStatus = (typeof PRESENCE_STATUSES)[number]

export const REQUEST_PRIORITIES = ['critical', 'high', 'medium', 'low'] as const
export type RequestPriority = (typeof REQUEST_PRIORITIES)[number]

export const REQUEST_STATUSES = ['draft', 'scheduled', 'in_progress', 'review', 'completed', 'archived'] as const
export type RequestStatus = (typeof REQUEST_STATUSES)[number]

export const TERRAIN_TYPES = ['wetland', 'industrial', 'forest', 'coastal', 'urban', 'agricultural'] as const
export type TerrainType = (typeof TERRAIN_TYPES)[number]

export const RESEARCH_GOALS = ['baseline', 'contamination', 'water_control', 'soil_recovery', 'impact_assessment'] as const
export type ResearchGoal = (typeof RESEARCH_GOALS)[number]

export const THRESHOLD_STATES = ['normal', 'attention', 'critical'] as const
export type ThresholdState = (typeof THRESHOLD_STATES)[number]

export const ATTACHMENT_KINDS = ['photo', 'document', 'sample'] as const
export type AttachmentKind = (typeof ATTACHMENT_KINDS)[number]

export const FIELD_VISIT_STATUSES = ['planned', 'active', 'complete'] as const
export type FieldVisitStatus = (typeof FIELD_VISIT_STATUSES)[number]

export const REPORT_STATUSES = ['draft', 'issued', 'accepted'] as const
export type ReportStatus = (typeof REPORT_STATUSES)[number]

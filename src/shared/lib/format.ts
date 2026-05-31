import { format, formatDistanceToNowStrict } from 'date-fns'
import { ru } from 'date-fns/locale'

import type {
  RequestPriority,
  RequestStatus,
  ReportStatus,
  TerrainType,
  ThresholdState,
  UserRole,
} from '@/shared/types/domain'

export function formatDate(date: string) {
  return format(new Date(date), 'd MMM yyyy, HH:mm', { locale: ru })
}

export function formatCompactDate(date: string) {
  return format(new Date(date), 'd MMM', { locale: ru })
}

export function formatRelative(date: string) {
  return formatDistanceToNowStrict(new Date(date), { addSuffix: true, locale: ru })
}

export function formatPercent(value: number) {
  return `${value.toFixed(0)}%`
}

export function formatArea(value: number) {
  return `${value.toFixed(1)} км²`
}

export function formatCoordinate(value: number) {
  return value.toFixed(4)
}

export const roleLabels: Record<UserRole, string> = {
  director: 'Руководитель',
  field: 'Начальник бригады',
  analyst: 'Аналитик',
}

export const priorityLabels: Record<RequestPriority, string> = {
  critical: 'Критический',
  high: 'Высокий',
  medium: 'Средний',
  low: 'Низкий',
}

export const statusLabels: Record<RequestStatus, string> = {
  draft: 'Черновик',
  scheduled: 'Запланировано',
  in_progress: 'В работе',
  review: 'На проверке',
  completed: 'Завершено',
  archived: 'Архив',
}

export const reportStatusLabels: Record<ReportStatus, string> = {
  draft: 'Черновик',
  issued: 'Выпущен',
  accepted: 'Согласован',
}

export const contaminationRiskLabels = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
} as const

export const terrainLabels: Record<TerrainType, string> = {
  wetland: 'Болотистая зона',
  industrial: 'Промышленная зона',
  forest: 'Лесной массив',
  coastal: 'Прибрежная линия',
  urban: 'Городская среда',
  agricultural: 'Сельхозтерритория',
}

export const thresholdLabels: Record<ThresholdState, string> = {
  normal: 'Норма',
  attention: 'Контроль',
  critical: 'Риск',
}

import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'

import type { FieldVisitStatus, ReportStatus, ThresholdState, UserRole } from '../common/domain.types'
import { PrismaService } from '../prisma.service'
import { BulkArchiveRequestsDto } from './dto/bulk-archive-requests.dto'
import { BulkAssignRequestsDto } from './dto/bulk-assign-requests.dto'
import { CreateRequestDto } from './dto/create-request.dto'
import { FieldUpdateDto } from './dto/field-update.dto'

@Injectable()
export class RequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.researchRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        requester: true,
        crewTeam: true,
        fieldVisit: {
          include: {
            metrics: true,
            attachments: true,
          },
        },
        comments: true,
        history: true,
        report: true,
        attachments: true,
      },
    })
  }

  async findOne(id: string) {
    const request = await this.prisma.researchRequest.findFirst({
      where: {
        OR: [{ id }, { number: id }],
      },
      include: {
        requester: true,
        crewTeam: true,
        fieldVisit: {
          include: {
            metrics: true,
            attachments: true,
          },
        },
        comments: true,
        history: true,
        report: true,
        attachments: true,
      },
    })

    if (!request) {
      throw new NotFoundException('Заявка не найдена')
    }

    return request
  }

  async create(dto: CreateRequestDto, currentUser: { id: string; role: UserRole }) {
    if (currentUser.role !== 'director') {
      throw new ForbiddenException('Создание заявки доступно только руководителю')
    }

    const count = await this.prisma.researchRequest.count()
    const number = `REQ-${24000 + count + 1}`
    const targetDate = dto.targetDate ? new Date(dto.targetDate) : new Date(Date.now() + 1000 * 60 * 60 * 24 * 4)

    return this.prisma.researchRequest.create({
      data: {
        number,
        title: dto.title,
        territoryName: dto.territoryName,
        lat: dto.lat,
        lng: dto.lng,
        areaKm2: dto.areaKm2,
        terrainType: dto.terrainType,
        goal: dto.goal,
        objective: dto.objective,
        priority: dto.priority,
        crewTeamId: dto.crewTeamId,
        requesterId: currentUser.id,
        targetDate,
        comment: dto.comment,
        additionalInstructions: dto.additionalInstructions ?? [],
        tags: dto.tags ?? [],
        status: dto.crewTeamId ? 'scheduled' : 'draft',
        fieldVisit: dto.crewTeamId
          ? {
              create: {
                crewTeamId: dto.crewTeamId,
                plannedAt: targetDate,
                progress: 0,
                weather: 'Не указано',
                equipment: [],
                observations: [],
              },
            }
          : undefined,
        history: {
          create: {
            actorId: currentUser.id,
            title: 'Заявка создана',
            description: 'Создана новая заявка на исследование.',
          },
        },
      },
      include: {
        requester: true,
        crewTeam: true,
        fieldVisit: { include: { metrics: true, attachments: true } },
        history: true,
      },
    })
  }

  async bulkAssign(dto: BulkAssignRequestsDto, currentUser: { id: string; role: UserRole }) {
    if (currentUser.role !== 'director') {
      throw new ForbiddenException('Назначение бригады доступно только руководителю')
    }

    const crewTeam = await this.prisma.crewTeam.findUnique({
      where: { id: dto.crewTeamId },
    })

    if (!crewTeam) {
      throw new NotFoundException('Бригада не найдена')
    }

    const requests = await this.prisma.researchRequest.findMany({
      where: {
        OR: [{ id: { in: dto.requestIds } }, { number: { in: dto.requestIds } }],
      },
      include: { fieldVisit: true },
    })

    if (!requests.length) {
      throw new BadRequestException('Не выбраны заявки для назначения')
    }

    await this.prisma.$transaction(
      requests.map((request) => {
        const nextStatus = ['draft', 'archived'].includes(request.status) ? 'scheduled' : request.status
        const nextVisitStatus: FieldVisitStatus =
          nextStatus === 'completed' || nextStatus === 'review'
            ? 'complete'
            : nextStatus === 'in_progress'
              ? 'active'
              : 'planned'

        return this.prisma.researchRequest.update({
          where: { id: request.id },
          data: {
            crewTeamId: crewTeam.id,
            status: nextStatus,
            updatedAt: new Date(),
            fieldVisit: request.fieldVisit
              ? {
                  update: {
                    crewTeamId: crewTeam.id,
                    plannedAt: request.targetDate,
                    status: nextVisitStatus,
                  },
                }
              : {
                  create: {
                    crewTeamId: crewTeam.id,
                    plannedAt: request.targetDate,
                    status: nextVisitStatus,
                    progress: 0,
                    weather: 'Не указано',
                    equipment: [],
                    observations: [],
                  },
                },
            history: {
              create: {
                actorId: currentUser.id,
                title: 'Назначена бригада',
                description: `Заявка назначена на ${crewTeam.label}.`,
              },
            },
          },
        })
      }),
    )

    return this.findAll()
  }

  async bulkArchive(dto: BulkArchiveRequestsDto, currentUser: { id: string; role: UserRole }) {
    if (currentUser.role !== 'director') {
      throw new ForbiddenException('Архивация заявок доступна только руководителю')
    }

    const requests = await this.prisma.researchRequest.findMany({
      where: {
        OR: [{ id: { in: dto.requestIds } }, { number: { in: dto.requestIds } }],
      },
      select: { id: true },
    })

    if (!requests.length) {
      throw new BadRequestException('Не выбраны заявки для архивации')
    }

    await this.prisma.$transaction(
      requests.map((request) =>
        this.prisma.researchRequest.update({
          where: { id: request.id },
          data: {
            status: 'archived',
            updatedAt: new Date(),
            history: {
              create: {
                actorId: currentUser.id,
                title: 'Заявка перенесена в архив',
                description: 'Заявка исключена из активного реестра и перенесена в архив.',
              },
            },
          },
        }),
      ),
    )

    return this.findAll()
  }

  async fieldUpdate(requestId: string, dto: FieldUpdateDto, currentUser: { id: string; role: UserRole }) {
    if (currentUser.role !== 'field' && currentUser.role !== 'director') {
      throw new ForbiddenException('Полевое обновление недоступно для этой роли')
    }

    const request = await this.prisma.researchRequest.findFirst({
      where: {
        OR: [{ id: requestId }, { number: requestId }],
      },
      include: {
        fieldVisit: {
          include: { metrics: true },
        },
      },
    })

    if (!request || !request.fieldVisit) {
      throw new NotFoundException('Выезд по заявке не найден')
    }

    const visitStatus: FieldVisitStatus =
      dto.status === 'completed' || dto.status === 'review' ? 'complete' : dto.status === 'in_progress' ? 'active' : 'planned'
    const normalizedObservation = dto.observation.trim()
    const normalizedMetricLabel = dto.metricLabel.trim()
    const normalizedMetricUnit = dto.metricUnit.trim()
    const observations = Array.isArray(request.fieldVisit.observations) ? (request.fieldVisit.observations as string[]) : []
    const hasObservation = observations.some((observation) => normalizeText(observation) === normalizeText(normalizedObservation))
    const existingMetric = request.fieldVisit.metrics.find(
      (metric) =>
        normalizeText(metric.label) === normalizeText(normalizedMetricLabel) &&
        normalizeText(metric.unit) === normalizeText(normalizedMetricUnit),
    )
    const metricChanged =
      !existingMetric ||
      existingMetric.value !== dto.metricValue ||
      existingMetric.threshold !== dto.metricThreshold
    const shouldCreateHistory =
      request.status !== dto.status ||
      request.fieldVisit.progress !== dto.progress ||
      !hasObservation ||
      metricChanged
    const shouldUpsertReport = dto.status === 'review' || dto.status === 'completed'
    const reportAuthor = shouldUpsertReport
      ? await this.prisma.user.findFirst({
          where: { role: 'analyst' },
          select: { id: true },
        })
      : null
    const reportStatus: ReportStatus = dto.status === 'completed' ? 'issued' : 'draft'
    const reportRisk = resolveReportRisk(request.riskIndex, dto.metricThreshold)
    const reportSummary = buildReportSummary({
      requestTitle: request.title,
      territoryName: request.territoryName,
      riskIndex: request.riskIndex,
      progress: dto.progress,
      metricLabel: normalizedMetricLabel,
      metricValue: dto.metricValue,
      metricUnit: normalizedMetricUnit,
      observation: normalizedObservation,
    })
    const reportRecommendations = buildReportRecommendations(reportRisk)
    const reportKeyFindings = [
      { label: 'Индекс риска', value: request.riskIndex, unit: '%' },
      { label: 'Прогресс выезда', value: dto.progress, unit: '%' },
      { label: normalizedMetricLabel, value: dto.metricValue, unit: normalizedMetricUnit },
      { label: 'Наблюдений', value: hasObservation ? observations.length : observations.length + 1, unit: 'шт.' },
    ]

    const metricOperation = existingMetric
      ? this.prisma.fieldMetric.update({
          where: { id: existingMetric.id },
          data: {
            value: dto.metricValue,
            threshold: dto.metricThreshold,
            delta: dto.metricValue - existingMetric.value,
          },
        })
      : this.prisma.fieldMetric.create({
          data: {
            fieldVisitId: request.fieldVisit.id,
            label: normalizedMetricLabel,
            unit: normalizedMetricUnit,
            value: dto.metricValue,
            threshold: dto.metricThreshold,
            delta: 0,
          },
        })

    await this.prisma.$transaction([
      metricOperation,
      this.prisma.researchRequest.update({
        where: { id: request.id },
        data: {
          status: dto.status,
          updatedAt: new Date(),
          fieldVisit: {
            update: {
              status: visitStatus,
              progress: dto.progress,
              startedAt: dto.status === 'in_progress' && !request.fieldVisit.startedAt ? new Date() : request.fieldVisit.startedAt,
              completedAt: dto.status === 'completed' ? new Date() : null,
              observations: hasObservation ? observations : [...observations, normalizedObservation],
            },
          },
          history: shouldCreateHistory
            ? {
                create: {
                  actorId: currentUser.id,
                  title: 'Полевое обновление',
                  description: existingMetric
                    ? `Статус изменен на ${dto.status}, обновлено наблюдение и полевая метрика.`
                    : `Статус изменен на ${dto.status}, добавлено наблюдение и новая метрика.`,
                },
              }
            : undefined,
        },
      }),
      ...(shouldUpsertReport
        ? [
            this.prisma.report.upsert({
              where: { requestId: request.id },
              create: {
                requestId: request.id,
                title: `Отчет по заявке ${request.number}`,
                status: reportStatus,
                authorId: reportAuthor?.id ?? currentUser.id,
                contaminationRisk: reportRisk,
                executiveSummary: reportSummary,
                recommendations: reportRecommendations,
                keyFindings: reportKeyFindings,
              },
              update: {
                status: reportStatus,
                generatedAt: new Date(),
                contaminationRisk: reportRisk,
                executiveSummary: reportSummary,
                recommendations: reportRecommendations,
                keyFindings: reportKeyFindings,
              },
            }),
          ]
        : []),
    ])

    return this.findOne(request.id)
  }
}

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLowerCase()
}

function resolveReportRisk(riskIndex: number, metricThreshold: ThresholdState): ThresholdState {
  if (metricThreshold === 'critical' || riskIndex >= 75) {
    return 'critical'
  }

  if (metricThreshold === 'attention' || riskIndex >= 45) {
    return 'attention'
  }

  return 'normal'
}

function buildReportSummary({
  requestTitle,
  territoryName,
  riskIndex,
  progress,
  metricLabel,
  metricValue,
  metricUnit,
  observation,
}: {
  requestTitle: string
  territoryName: string
  riskIndex: number
  progress: number
  metricLabel: string
  metricValue: number
  metricUnit: string
  observation: string
}) {
  return [
    `По заявке «${requestTitle}» сформирована автоматическая сводка полевых материалов.`,
    `Объект: ${territoryName}. Индекс риска: ${riskIndex}%. Прогресс выезда: ${progress}%.`,
    `Ключевая метрика: ${metricLabel} — ${metricValue} ${metricUnit}.`,
    `Последнее наблюдение: ${observation}.`,
  ].join(' ')
}

function buildReportRecommendations(risk: ThresholdState) {
  if (risk === 'critical') {
    return [
      'Передать материалы аналитику в приоритетном порядке',
      'Проверить критичные точки и подтвердить результаты повторным контролем',
      'Подготовить рекомендации по снижению экологического риска',
    ]
  }

  if (risk === 'attention') {
    return [
      'Провести аналитическую проверку отклонений',
      'Сопоставить полевые показатели с предыдущими обследованиями',
      'Определить необходимость повторного выезда',
    ]
  }

  return [
    'Зафиксировать результаты в итоговой сводке',
    'Оставить объект на плановом мониторинге',
    'Использовать данные как базовую линию для следующих обследований',
  ]
}

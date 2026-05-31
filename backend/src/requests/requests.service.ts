import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'

import type { FieldVisitStatus, UserRole } from '../common/domain.types'
import { PrismaService } from '../prisma.service'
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

  async fieldUpdate(requestId: string, dto: FieldUpdateDto, currentUser: { id: string; role: UserRole }) {
    if (currentUser.role !== 'field' && currentUser.role !== 'director') {
      throw new ForbiddenException('Полевое обновление недоступно для этой роли')
    }

    const request = await this.prisma.researchRequest.findFirst({
      where: {
        OR: [{ id: requestId }, { number: requestId }],
      },
      include: { fieldVisit: true },
    })

    if (!request || !request.fieldVisit) {
      throw new NotFoundException('Выезд по заявке не найден')
    }

    const visitStatus: FieldVisitStatus =
      dto.status === 'completed' ? 'complete' : dto.status === 'in_progress' ? 'active' : 'planned'

    return this.prisma.researchRequest.update({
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
            observations: [
              ...(Array.isArray(request.fieldVisit.observations) ? (request.fieldVisit.observations as string[]) : []),
              dto.observation,
            ],
            metrics: {
              create: {
                label: dto.metricLabel,
                unit: dto.metricUnit,
                value: dto.metricValue,
                threshold: dto.metricThreshold,
                delta: 0,
              },
            },
          },
        },
        history: {
          create: {
            actorId: currentUser.id,
            title: 'Полевое обновление',
            description: `Статус изменен на ${dto.status}, добавлено наблюдение и новая метрика.`,
          },
        },
      },
      include: {
        fieldVisit: { include: { metrics: true, attachments: true } },
        history: true,
      },
    })
  }
}

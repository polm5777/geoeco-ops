import { Injectable } from '@nestjs/common'

import { PrismaService } from '../prisma.service'

@Injectable()
export class CrewTeamsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.crewTeam.findMany({
      orderBy: { label: 'asc' },
    })
  }
}

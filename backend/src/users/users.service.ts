import { Injectable } from '@nestjs/common'

import { PrismaService } from '../prisma.service'

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        role: true,
        title: true,
        team: true,
        avatar: true,
        location: true,
        status: true,
        createdAt: true,
      },
    })
  }

  async findPublicById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        role: true,
        title: true,
        team: true,
        avatar: true,
        location: true,
        status: true,
        createdAt: true,
      },
    })
  }
}

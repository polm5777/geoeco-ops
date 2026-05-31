import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { compare, hash } from 'bcryptjs'

import { PrismaService } from '../prisma.service'
import { UsersService } from '../users/users.service'
import { LoginDto } from './dto/login.dto'
import { RegisterDto } from './dto/register.dto'

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  private buildCrewCode(label: string) {
    return `crew-${label
      .trim()
      .toLowerCase()
      .replace(/[^a-zа-я0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')}-${Date.now()}`
  }

  async register(dto: RegisterDto) {
    const [existingUser, existingEmail] = await Promise.all([
      this.prisma.user.findUnique({ where: { username: dto.username } }),
      this.prisma.user.findUnique({ where: { email: dto.email } }),
    ])

    if (existingUser) {
      throw new ConflictException('Логин уже занят')
    }

    if (existingEmail) {
      throw new ConflictException('Email уже зарегистрирован')
    }

    const passwordHash = await hash(dto.password, 10)
    const avatar = dto.name
      .split(' ')
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('')

    const normalizedTeam = dto.team?.trim() ?? ''
    const normalizedLocation = dto.location?.trim() || 'Не указано'

    const user = await this.prisma.$transaction(async (tx) => {
      if (dto.role === 'field' && normalizedTeam) {
        const existingCrew = await tx.crewTeam.findFirst({
          where: { label: normalizedTeam },
        })

        if (existingCrew) {
          const currentMembers = Array.isArray(existingCrew.members) ? (existingCrew.members as string[]) : []
          if (!currentMembers.includes(dto.name)) {
            await tx.crewTeam.update({
              where: { id: existingCrew.id },
              data: {
                members: [...currentMembers, dto.name],
                region: existingCrew.region || normalizedLocation,
              },
            })
          }
        } else {
          await tx.crewTeam.create({
            data: {
              code: this.buildCrewCode(normalizedTeam),
              label: normalizedTeam,
              region: normalizedLocation,
              readiness: 70,
              members: [dto.name],
              transport: [],
            },
          })
        }
      }

      return tx.user.create({
        data: {
          username: dto.username,
          email: dto.email,
          passwordHash,
          name: dto.name,
          role: dto.role,
          title: dto.title,
          team: normalizedTeam,
          avatar,
          location: normalizedLocation,
          status: dto.role === 'field' ? 'field' : 'online',
        },
      })
    })

    return this.buildAuthResponse(user.id)
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { username: dto.username.trim().toLowerCase() },
    })

    if (!user) {
      throw new UnauthorizedException('Неверный логин или пароль')
    }

    const isPasswordValid = await compare(dto.password, user.passwordHash)
    if (!isPasswordValid) {
      throw new UnauthorizedException('Неверный логин или пароль')
    }

    return this.buildAuthResponse(user.id)
  }

  private async buildAuthResponse(userId: string) {
    const user = await this.usersService.findPublicById(userId)
    if (!user) {
      throw new UnauthorizedException('Пользователь не найден')
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      role: user.role,
    })

    return {
      accessToken,
      user,
    }
  }
}

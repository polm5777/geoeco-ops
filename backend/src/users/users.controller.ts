import { Controller, Get, UseGuards } from '@nestjs/common'

import { Roles } from '../common/decorators/roles.decorator'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { RolesGuard } from '../common/guards/roles.guard'
import { UsersService } from './users.service'

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Roles('director')
  @Get()
  findAll() {
    return this.usersService.findAll()
  }
}

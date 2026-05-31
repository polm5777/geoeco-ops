import { Controller, Get, UseGuards } from '@nestjs/common'

import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { CrewTeamsService } from './crew-teams.service'

@UseGuards(JwtAuthGuard)
@Controller('crew-teams')
export class CrewTeamsController {
  constructor(private readonly crewTeamsService: CrewTeamsService) {}

  @Get()
  findAll() {
    return this.crewTeamsService.findAll()
  }
}

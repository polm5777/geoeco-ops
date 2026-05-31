import { Controller, Param, Post, UseGuards } from '@nestjs/common'

import { Roles } from '../common/decorators/roles.decorator'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { RolesGuard } from '../common/guards/roles.guard'
import { AiService } from './ai.service'

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Roles('director', 'field', 'analyst')
  @Post('requests/:id/summary')
  generateRequestSummary(@Param('id') id: string) {
    return this.aiService.generateRequestSummary(id)
  }
}

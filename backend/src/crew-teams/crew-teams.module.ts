import { Module } from '@nestjs/common'

import { CrewTeamsController } from './crew-teams.controller'
import { CrewTeamsService } from './crew-teams.service'

@Module({
  controllers: [CrewTeamsController],
  providers: [CrewTeamsService],
  exports: [CrewTeamsService],
})
export class CrewTeamsModule {}

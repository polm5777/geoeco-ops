import { Module } from '@nestjs/common'

import { RequestsModule } from '../requests/requests.module'
import { AiController } from './ai.controller'
import { AiService } from './ai.service'

@Module({
  imports: [RequestsModule],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}

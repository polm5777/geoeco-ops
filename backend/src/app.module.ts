import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { ServeStaticModule } from '@nestjs/serve-static'
import { join } from 'node:path'

import { AiModule } from './ai/ai.module'
import { AuthModule } from './auth/auth.module'
import { CrewTeamsModule } from './crew-teams/crew-teams.module'
import { PrismaModule } from './prisma.module'
import { RequestsModule } from './requests/requests.module'
import { UploadsModule } from './uploads/uploads.module'
import { UsersModule } from './users/users.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ServeStaticModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          rootPath: join(process.cwd(), config.get<string>('UPLOAD_DIR', 'uploads')),
          serveRoot: '/uploads',
        },
      ],
    }),
    PrismaModule,
    AiModule,
    AuthModule,
    UsersModule,
    CrewTeamsModule,
    RequestsModule,
    UploadsModule,
  ],
})
export class AppModule {}

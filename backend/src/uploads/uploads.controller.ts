import { Controller, Param, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { diskStorage } from 'multer'
import { existsSync, mkdirSync } from 'node:fs'
import { extname, join } from 'node:path'

import { CurrentUser } from '../common/decorators/current-user.decorator'
import type { UserRole } from '../common/domain.types'
import { Roles } from '../common/decorators/roles.decorator'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { RolesGuard } from '../common/guards/roles.guard'
import { UploadsService } from './uploads.service'

const uploadRoot = join(process.cwd(), 'uploads')
if (!existsSync(uploadRoot)) {
  mkdirSync(uploadRoot, { recursive: true })
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Roles('director', 'field')
  @Post('requests/:requestId/photo')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_, __, callback) => {
          callback(null, uploadRoot)
        },
        filename: (_, file, callback) => {
          const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
          callback(null, `${uniqueSuffix}${extname(file.originalname)}`)
        },
      }),
      fileFilter: (_, file, callback) => {
        callback(null, file.mimetype.startsWith('image/'))
      },
      limits: {
        fileSize: 10 * 1024 * 1024,
      },
    }),
  )
  uploadRequestPhoto(
    @Param('requestId') requestId: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() currentUser: { id: string; role: UserRole },
  ) {
    return this.uploadsService.attachToRequest(requestId, file, currentUser)
  }
}

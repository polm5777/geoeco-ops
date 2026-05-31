import { Injectable, NotFoundException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import type { UserRole } from '../common/domain.types'
import { PrismaService } from '../prisma.service'

@Injectable()
export class UploadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async attachToRequest(
    requestId: string,
    file: Express.Multer.File,
    currentUser: { id: string; role: UserRole },
  ) {
    const request = await this.prisma.researchRequest.findFirst({
      where: {
        OR: [{ id: requestId }, { number: requestId }],
      },
      include: { fieldVisit: true },
    })

    if (!request) {
      throw new NotFoundException('Заявка не найдена')
    }

    const uploadDir = this.config.get<string>('UPLOAD_DIR', 'uploads').replace(/\\/g, '/')
    const publicUrl = `/${uploadDir}/${file.filename}`

    return this.prisma.attachment.create({
      data: {
        requestId: request.id,
        fieldVisitId: request.fieldVisit?.id,
        uploadedById: currentUser.id,
        kind: 'photo',
        fileName: file.originalname,
        storagePath: file.path,
        mimeType: file.mimetype,
        size: file.size,
        publicUrl,
      },
    })
  }
}

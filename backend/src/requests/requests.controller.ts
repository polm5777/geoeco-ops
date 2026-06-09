import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common'

import { CurrentUser } from '../common/decorators/current-user.decorator'
import type { UserRole } from '../common/domain.types'
import { Roles } from '../common/decorators/roles.decorator'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { RolesGuard } from '../common/guards/roles.guard'
import { BulkArchiveRequestsDto } from './dto/bulk-archive-requests.dto'
import { BulkAssignRequestsDto } from './dto/bulk-assign-requests.dto'
import { CreateRequestDto } from './dto/create-request.dto'
import { FieldUpdateDto } from './dto/field-update.dto'
import { RequestsService } from './requests.service'

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('requests')
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  @Get()
  findAll() {
    return this.requestsService.findAll()
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.requestsService.findOne(id)
  }

  @Roles('director')
  @Post()
  create(@Body() dto: CreateRequestDto, @CurrentUser() currentUser: { id: string; role: UserRole }) {
    return this.requestsService.create(dto, currentUser)
  }

  @Roles('director')
  @Patch('bulk/assign')
  bulkAssign(@Body() dto: BulkAssignRequestsDto, @CurrentUser() currentUser: { id: string; role: UserRole }) {
    return this.requestsService.bulkAssign(dto, currentUser)
  }

  @Roles('director')
  @Patch('bulk/archive')
  bulkArchive(@Body() dto: BulkArchiveRequestsDto, @CurrentUser() currentUser: { id: string; role: UserRole }) {
    return this.requestsService.bulkArchive(dto, currentUser)
  }

  @Roles('director', 'field')
  @Patch(':id/field-update')
  fieldUpdate(
    @Param('id') id: string,
    @Body() dto: FieldUpdateDto,
    @CurrentUser() currentUser: { id: string; role: UserRole },
  ) {
    return this.requestsService.fieldUpdate(id, dto, currentUser)
  }
}

import { ArrayNotEmpty, IsArray, IsString } from 'class-validator'

export class BulkArchiveRequestsDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  requestIds!: string[]
}

import { ArrayNotEmpty, IsArray, IsString } from 'class-validator'

export class BulkAssignRequestsDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  requestIds!: string[]

  @IsString()
  crewTeamId!: string
}

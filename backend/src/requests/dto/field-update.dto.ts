import { IsIn, IsNumber, IsString, Max, Min, MinLength } from 'class-validator'

import { THRESHOLD_STATES, type RequestStatus, type ThresholdState } from '../../common/domain.types'

export class FieldUpdateDto {
  @IsIn(['scheduled', 'in_progress', 'review', 'completed'])
  status!: Extract<RequestStatus, 'scheduled' | 'in_progress' | 'review' | 'completed'>

  @IsNumber()
  @Min(0)
  @Max(100)
  progress!: number

  @IsString()
  @MinLength(5)
  observation!: string

  @IsString()
  metricLabel!: string

  @IsString()
  metricUnit!: string

  @IsNumber()
  metricValue!: number

  @IsIn(THRESHOLD_STATES)
  metricThreshold!: ThresholdState
}

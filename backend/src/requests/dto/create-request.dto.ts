import { IsArray, IsDateString, IsIn, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator'

import {
  RESEARCH_GOALS,
  REQUEST_PRIORITIES,
  TERRAIN_TYPES,
  type ResearchGoal,
  type RequestPriority,
  type TerrainType,
} from '../../common/domain.types'

export class CreateRequestDto {
  @IsString()
  @MinLength(4)
  title!: string

  @IsString()
  territoryName!: string

  @IsNumber()
  lat!: number

  @IsNumber()
  lng!: number

  @IsNumber()
  @Min(0.1)
  areaKm2!: number

  @IsIn(TERRAIN_TYPES)
  terrainType!: TerrainType

  @IsIn(RESEARCH_GOALS)
  goal!: ResearchGoal

  @IsString()
  @MinLength(10)
  objective!: string

  @IsIn(REQUEST_PRIORITIES)
  priority!: RequestPriority

  @IsOptional()
  @IsString()
  crewTeamId?: string

  @IsOptional()
  @IsDateString()
  targetDate?: string

  @IsString()
  @MinLength(5)
  comment!: string

  @IsOptional()
  @IsArray()
  additionalInstructions?: string[]

  @IsOptional()
  @IsArray()
  tags?: string[]
}

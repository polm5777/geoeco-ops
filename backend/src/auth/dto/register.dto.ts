import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator'

import { USER_ROLES, type UserRole } from '../../common/domain.types'

export class RegisterDto {
  @IsString()
  @MinLength(3)
  username!: string

  @IsEmail()
  email!: string

  @IsString()
  @MinLength(6)
  password!: string

  @IsString()
  @MinLength(2)
  name!: string

  @IsIn(USER_ROLES)
  role!: UserRole

  @IsString()
  title!: string

  @IsOptional()
  @IsString()
  team?: string

  @IsOptional()
  @IsString()
  location?: string
}

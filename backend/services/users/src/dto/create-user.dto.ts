// backend/services/users/src/dto/create-user.dto.ts

import {
  IsString,
  IsNumber,
  IsEmail,
  IsOptional,
  IsBoolean,
  IsEnum,
  ValidateNested,
  Min,
} from "class-validator";
import { Type } from "class-transformer";

// ── Sub-DTOs ────────────────────────────────────────────────────────────────

export class RpgStatsDto {
  @IsNumber() @Min(0) strength!: number;
  @IsNumber() @Min(0) intelligence!: number;
  @IsNumber() @Min(0) charisma!: number;
  @IsNumber() @Min(0) luck!: number;
  @IsNumber() @Min(0) experience!: number;
  @IsNumber() @Min(0) level!: number;
}

export class FtUserDataDto {
  @IsNumber()          id!: number;
  @IsString()          login!: string;
  @IsEmail()           email!: string;
  @IsString()          firstName!: string;
  @IsString()          lastName!: string;
  @IsString()          displayName!: string;
  @IsOptional() @IsString() imageUrl!: string | null;
  @IsOptional() @IsString() poolYear!: string | null;
  @IsOptional() @IsString() poolMonth!: string | null;
  @IsNumber()          wallet!: number;
  @IsNumber()          correctionPoints!: number;
  @IsNumber()          cursusLevel!: number;
  @IsBoolean()         isStaff!: boolean;
}

// ── Create User DTO ─────────────────────────────────────────────────────────
// Enviado por el AuthService tras un login exitoso en 42.

export class CreateUserDto {
  @IsNumber()
  ftId!: number;

  @IsString()
  login!: string;

  @IsEmail()
  email!: string;

  @IsString()
  displayName!: string;

  @IsOptional()
  @IsString()
  imageUrl?: string | null;

  @IsOptional()
  @IsEnum({ ADMIN: "ADMIN", PLAYER: "PLAYER", GUEST: "GUEST" })
  role?: string;

  @ValidateNested()
  @Type(() => RpgStatsDto)
  rpgStats!: RpgStatsDto;

  @ValidateNested()
  @Type(() => FtUserDataDto)
  ftData!: FtUserDataDto;
}

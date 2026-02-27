// backend/services/users/src/dto/create-account.dto.ts

import {
  IsString,
  IsNumber,
  IsEmail,
  IsOptional,
  IsBoolean,
  IsArray,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";

// ── Sub-DTOs ────────────────────────────────────────────────────────────────

export class ApprovedProjectDto {
  @IsNumber()   id!: number;
  @IsString()   name!: string;
  @IsString()   slug!: string;
  @IsOptional() @IsNumber() finalMark!: number | null;
  @IsOptional() @IsString() markedAt!: string | null;
}

export class ProfileDataDto {
  @IsString()          firstName!: string;
  @IsString()          lastName!: string;
  @IsString()          displayName!: string;
  @IsOptional() @IsString() poolYear!: string | null;
  @IsOptional() @IsString() poolMonth!: string | null;
  @IsNumber()          wallet!: number;
  @IsNumber()          correctionPoints!: number;
  @IsNumber()          cursusLevel!: number;
  @IsBoolean()         isStaff!: boolean;
  @IsOptional() @IsString() coalition!: string | null;
  @IsOptional() @IsString() coalitionColor!: string | null;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ApprovedProjectDto)
  approvedProjects?: ApprovedProjectDto[];

  @IsOptional()
  projectScores?: Record<string, number>;
}

// ── Create Account DTO ──────────────────────────────────────────────────────
// Enviado por el AuthService tras un login exitoso en 42.

export class CreateAccountDto {
  @IsNumber()
  ftId!: number;

  @IsString()
  login!: string;

  @IsEmail()
  email!: string;

  @IsOptional()
  @IsString()
  imageUrl?: string | null;

  @ValidateNested()
  @Type(() => ProfileDataDto)
  profileData!: ProfileDataDto;
}

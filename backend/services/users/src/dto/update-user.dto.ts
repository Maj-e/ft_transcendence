// backend/services/users/src/dto/update-user.dto.ts

import { IsOptional, IsString, IsEnum, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { RpgStatsDto, FtUserDataDto } from "./create-user.dto";

/**
 * DTO para actualizar un usuario existente.
 * Todos los campos son opcionales — solo se actualizan los enviados.
 */
export class UpdateUserDto {
  @IsOptional()
  @IsString()
  displayName?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string | null;

  @IsOptional()
  @IsEnum({ ADMIN: "ADMIN", PLAYER: "PLAYER", GUEST: "GUEST" })
  role?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => RpgStatsDto)
  rpgStats?: RpgStatsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => FtUserDataDto)
  ftData?: FtUserDataDto;
}

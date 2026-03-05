// backend/services/users/src/dto/update-profile.dto.ts
//
// DTO para actualización del perfil de usuario (statusMessage).

import { IsOptional, IsString, MaxLength } from "class-validator";

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(280)
  statusMessage?: string | null;
}

// backend/services/users/src/dto/update-account.dto.ts

import { IsOptional, IsString, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { UpdateProfileDataDto } from "./update-profile-data.dto";

/**
 * DTO para actualizar una cuenta desde endpoints públicos.
 * Todos los campos son opcionales — solo se actualizan los enviados.
 *
 * IMPORTANTE: Usa UpdateProfileDataDto (sin isStaff, wallet, etc.)
 * en lugar de ProfileDataDto completo para evitar privilege escalation.
 * Los campos controlados por el servidor solo se actualizan vía
 * find-or-create (protegido por ServiceAuthGuard).
 */
export class UpdateAccountDto {
  @IsOptional()
  @IsString()
  imageUrl?: string | null;

  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateProfileDataDto)
  profileData?: UpdateProfileDataDto;
}

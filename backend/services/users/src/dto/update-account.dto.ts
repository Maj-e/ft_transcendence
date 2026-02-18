// backend/services/users/src/dto/update-account.dto.ts

import { IsOptional, IsString, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { ProfileDataDto } from "./create-account.dto";

/**
 * DTO para actualizar una cuenta.
 * Todos los campos son opcionales — solo se actualizan los enviados.
 */
export class UpdateAccountDto {
  @IsOptional()
  @IsString()
  imageUrl?: string | null;

  @IsOptional()
  @ValidateNested()
  @Type(() => ProfileDataDto)
  profileData?: ProfileDataDto;
}

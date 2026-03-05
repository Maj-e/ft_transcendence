// backend/services/player/src/dto/create-character.dto.ts

import {
  IsString,
  IsEnum,
  IsUUID,
  IsOptional,
  MaxLength,
  MinLength,
  IsInt,
  Min,
} from "class-validator";
import { ClassName } from "../entities/character.entity";

/**
 * DTO para crear un Character.
 * Enviado por el AuthService cuando un usuario se registra por primera vez.
 * Los stats se inicializan automáticamente según la clase elegida.
 */
export class CreateCharacterDto {
  @IsUUID()
  userId!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(32)
  name!: string;

  @IsOptional()
  @IsEnum(ClassName)
  className?: ClassName;

  @IsOptional()
  @IsInt()
  @Min(0)
  maxCustomizationPoints?: number;
}

// backend/services/player/src/dto/update-character.dto.ts

import {
  IsOptional,
  IsString,
  IsEnum,
  IsInt,
  IsArray,
  Min,
} from "class-validator";
import { ClassName } from "../entities/character.entity";

/**
 * DTO para actualizar un Character.
 * Usado por el Game service para actualizar stats, inventario, etc.
 */
export class UpdateCharacterDto {
  @IsOptional() @IsString()           name?: string;
  @IsOptional() @IsEnum(ClassName)    className?: ClassName;

  // Stats base
  @IsOptional() @IsInt() @Min(1) str?: number;
  @IsOptional() @IsInt() @Min(1) dex?: number;
  @IsOptional() @IsInt() @Min(1) int?: number;
  @IsOptional() @IsInt() @Min(1) con?: number;

  // Skills
  @IsOptional() @IsInt() @Min(0) melee?: number;
  @IsOptional() @IsInt() @Min(0) ranged?: number;
  @IsOptional() @IsInt() @Min(0) magic?: number;

  // Stats derivados
  @IsOptional() @IsInt() @Min(0) maxHP?: number;
  @IsOptional() @IsInt() @Min(0) currentHP?: number;
  @IsOptional() @IsInt() @Min(0) magicPoints?: number;

  // Progresión (jsonb arrays)
  @IsOptional() @IsArray() talents?: string[];
  @IsOptional() @IsArray() inventory?: string[];
  @IsOptional() @IsArray() spells?: string[];
}

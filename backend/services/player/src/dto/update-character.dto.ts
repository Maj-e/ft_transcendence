// backend/services/player/src/dto/update-character.dto.ts

import {
  IsOptional,
  IsString,
  IsInt,
  IsArray,
  Min,
  Max,
  MaxLength,
  MinLength,
} from "class-validator";

/**
 * DTO para actualizar un Character.
 * Usado por el Game service para actualizar stats, inventario, etc.
 * className NO es actualizable — para jugar otra clase se crea un character nuevo.
 * maxHP NO es actualizable directamente — se recalcula a partir de con.
 */
export class UpdateCharacterDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(32)
  name?: string;

  // Stats base (max 10 por diseño de game-logic)
  @IsOptional() @IsInt() @Min(1) @Max(99) str?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) dex?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) int?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) con?: number;

  // Skills (max 5 por diseño de game-logic)
  @IsOptional() @IsInt() @Min(0) @Max(99) melee?: number;
  @IsOptional() @IsInt() @Min(0) @Max(99) ranged?: number;
  @IsOptional() @IsInt() @Min(0) @Max(99) magic?: number;

  // Stats derivados — maxHP se excluye, se recalcula automáticamente desde con
  @IsOptional() @IsInt() @Min(0) @Max(9999) currentHP?: number;
  @IsOptional() @IsInt() @Min(0) @Max(9999) magicPoints?: number;

  // Progresión (jsonb arrays)
  @IsOptional() @IsArray() @IsString({ each: true }) talents?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) inventory?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) spells?: string[];
}

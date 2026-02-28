import { IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from "class-validator";
import { CatalogType } from "../../catalog/catalog.types";

export class UnequipElementDto {
  @IsEnum(CatalogType)
  type!: CatalogType;

  @IsOptional()
  @IsString()
  @MinLength(1)
  elementId?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  slot?: number;
}

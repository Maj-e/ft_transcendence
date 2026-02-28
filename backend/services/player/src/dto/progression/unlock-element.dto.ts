import { IsEnum, IsString, MinLength } from "class-validator";
import { CatalogType } from "../../catalog/catalog.types";

export class UnlockElementDto {
  @IsEnum(CatalogType)
  type!: CatalogType;

  @IsString()
  @MinLength(1)
  elementId!: string;
}

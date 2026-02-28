import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from "class-validator";
import { ClassName } from "../entities/character.entity";

export class CreateMyCharacterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(32)
  name!: string;

  @IsOptional()
  @IsEnum(ClassName)
  className?: ClassName;
}

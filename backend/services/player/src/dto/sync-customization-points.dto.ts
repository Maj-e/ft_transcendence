import { IsInt, Min } from "class-validator";

export class SyncCustomizationPointsDto {
  @IsInt()
  @Min(0)
  maxCustomizationPoints!: number;
}

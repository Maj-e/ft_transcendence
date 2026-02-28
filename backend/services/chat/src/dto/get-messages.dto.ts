// backend/services/chat/src/dto/get-messages.dto.ts

import { IsUUID, IsOptional, IsInt, Min, Max } from "class-validator";
import { Type } from "class-transformer";

export class GetMessagesDto {
  @IsUUID()
  userId!: string;

  @IsUUID()
  otherUserId!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 50;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number = 0;
}

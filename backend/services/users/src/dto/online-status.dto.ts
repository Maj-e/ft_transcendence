// backend/services/users/src/dto/online-status.dto.ts
//
// DTO validado para consultar el estado online de múltiples usuarios.

import { IsArray, IsUUID, ArrayMaxSize } from "class-validator";

export class OnlineStatusDto {
  @IsArray()
  @IsUUID("4", { each: true })
  @ArrayMaxSize(100)
  userIds!: string[];
}

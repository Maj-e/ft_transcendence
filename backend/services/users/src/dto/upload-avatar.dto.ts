// backend/services/users/src/dto/upload-avatar.dto.ts
//
// DTO para subida de avatar personalizado (base64 data URI).

import { IsString, MaxLength, Matches } from "class-validator";

export class UploadAvatarDto {
  /**
   * Avatar as base64 data URI.
   * Expected format: data:image/(png|jpeg|gif|webp);base64,...
   * Max ~500KB encoded.
   */
  @IsString()
  @MaxLength(700000) // ~500KB base64
  @Matches(/^data:image\/(png|jpeg|gif|webp|jpg);base64,/, {
    message: "avatar must be a valid base64 data URI (data:image/...;base64,...)",
  })
  avatar!: string;
}

// backend/services/chat/src/dto/send-message.dto.ts

import { IsUUID, IsString, MaxLength, MinLength } from "class-validator";

export class SendMessageDto {
  @IsUUID()
  senderId!: string;

  @IsUUID()
  receiverId!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  content!: string;
}

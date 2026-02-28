// backend/services/friends/src/dto/create-friendship.dto.ts

import { IsUUID } from "class-validator";

export class CreateFriendshipDto {
  @IsUUID()
  requesterId!: string;

  @IsUUID()
  addresseeId!: string;
}

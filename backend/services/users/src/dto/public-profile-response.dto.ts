// backend/services/users/src/dto/public-profile-response.dto.ts
//
// Response DTO for the public profile endpoint.
// Explicitly defines the shape of public-facing user data.

import type { ProfileDataJson } from "../entities/user-account.entity";

export class PublicProfileResponseDto {
  id!: string;
  login!: string;
  displayName!: string;
  avatar!: string | null;
  imageUrl!: string | null;
  customAvatar!: string | null;
  statusMessage!: string | null;
  online!: boolean;
  lastSeenAt!: Date | null;
  profileData!: ProfileDataJson;
  customizationPoints!: number;
  createdAt!: Date;

  static fromEntity(
    account: {
      id: string;
      login: string;
      imageUrl: string | null;
      customAvatar: string | null;
      statusMessage: string | null;
      lastSeenAt: Date | null;
      profileData: ProfileDataJson;
      customizationPoints: number;
      createdAt: Date;
    },
    online: boolean,
  ): PublicProfileResponseDto {
    const dto = new PublicProfileResponseDto();
    dto.id = account.id;
    dto.login = account.login;
    dto.displayName = account.profileData?.displayName ?? account.login;
    dto.avatar = account.customAvatar ?? account.imageUrl;
    dto.imageUrl = account.imageUrl;
    dto.customAvatar = account.customAvatar;
    dto.statusMessage = account.statusMessage;
    dto.online = online;
    dto.lastSeenAt = account.lastSeenAt;
    dto.profileData = account.profileData;
    dto.customizationPoints = account.customizationPoints;
    dto.createdAt = account.createdAt;
    return dto;
  }
}

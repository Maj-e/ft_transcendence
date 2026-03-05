// backend/services/users/src/dto/update-privacy-settings.dto.ts
//
// DTO for updating privacy settings.
// All fields optional — only provided fields are updated.

import { IsOptional, IsBoolean } from "class-validator";

export class UpdatePrivacySettingsDto {
  @IsOptional()
  @IsBoolean()
  showLevel?: boolean;

  @IsOptional()
  @IsBoolean()
  showProjects?: boolean;

  @IsOptional()
  @IsBoolean()
  showStats?: boolean;

  @IsOptional()
  @IsBoolean()
  showFriends?: boolean;

  @IsOptional()
  @IsBoolean()
  showStatus?: boolean;
}

// backend/services/users/src/dto/update-profile-data.dto.ts
//
// DTO restringido para actualización de profileData desde endpoints públicos.
// EXCLUYE campos controlados por el servidor: isStaff, wallet, correctionPoints,
// cursusLevel, approvedProjects, projectScores.
// Esos campos solo se actualizan vía find-or-create (ServiceAuthGuard).

import { IsString, IsOptional } from "class-validator";

export class UpdateProfileDataDto {
  @IsOptional() @IsString() firstName?: string;
  @IsOptional() @IsString() lastName?: string;
  @IsOptional() @IsString() displayName?: string;
  @IsOptional() @IsString() poolYear?: string | null;
  @IsOptional() @IsString() poolMonth?: string | null;
  @IsOptional() @IsString() coalition?: string | null;

  // isStaff, wallet, correctionPoints, cursusLevel, approvedProjects,
  // projectScores are intentionally OMITTED — server-only fields.
}

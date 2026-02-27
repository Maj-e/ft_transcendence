// backend/services/auth/src/dto/change-password.dto.ts

import { IsString, MinLength, MaxLength, Matches } from "class-validator";

/**
 * DTO para cambiar la contraseña desde el Auth Service.
 * Valida ambos campos antes de delegar al Accounts Service.
 */
export class ChangePasswordDto {
  @IsString()
  @MinLength(1, { message: "Current password is required" })
  @MaxLength(72, { message: "Password must not exceed 72 characters" })
  currentPassword!: string;

  @IsString()
  @MinLength(8, { message: "New password must be at least 8 characters" })
  @MaxLength(72, { message: "New password must not exceed 72 characters" })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/, {
    message:
      "New password must contain at least one uppercase letter, one lowercase letter, one digit, and one special character",
  })
  newPassword!: string;
}

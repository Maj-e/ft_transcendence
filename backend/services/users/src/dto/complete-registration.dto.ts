// backend/services/users/src/dto/complete-registration.dto.ts

import { IsString, IsUUID, MinLength, MaxLength, Matches, IsBoolean, Equals } from "class-validator";

/**
 * DTO para completar el registro asignando una contraseña local.
 * Solo se acepta si el usuario fue previamente validado por OAuth2 (42 API)
 * y aún no tiene contraseña asignada (registrationComplete === false).
 */
export class CompleteRegistrationDto {
  @IsUUID()
  userId!: string;

  @IsString()
  @MinLength(8, { message: "Password must be at least 8 characters" })
  @MaxLength(72, { message: "Password must not exceed 72 characters" }) // bcrypt limit
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/, {
    message:
      "Password must contain at least one uppercase letter, one lowercase letter, one digit, and one special character",
  })
  password!: string;

  @IsBoolean({ message: "You must accept the Terms of Service and Privacy Policy" })
  @Equals(true, { message: "You must accept the Terms of Service and Privacy Policy" })
  acceptTerms!: boolean;
}

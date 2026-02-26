// backend/services/auth/src/dto/login-local.dto.ts

import { IsEmail, IsString, MinLength } from "class-validator";

/**
 * DTO para login local en el Auth Service.
 * Valida email + password antes de delegar al Accounts Service.
 */
export class LoginLocalDto {
  @IsEmail({}, { message: "Must be a valid email address" })
  email!: string;

  @IsString()
  @MinLength(1, { message: "Password is required" })
  password!: string;
}

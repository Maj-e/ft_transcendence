// backend/services/users/src/dto/login-local.dto.ts

import { IsEmail, IsString, MinLength, MaxLength } from "class-validator";

/**
 * DTO para login local (Email/Password).
 * Solo funciona para usuarios que completaron el registro
 * (validados por OAuth2 de 42 + contraseña local asignada).
 */
export class LoginLocalDto {
  @IsEmail({}, { message: "Must be a valid email address" })
  email!: string;

  @IsString()
  @MinLength(1, { message: "Password is required" })
  @MaxLength(72, { message: "Password must not exceed 72 characters" })
  password!: string;
}

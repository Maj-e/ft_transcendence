import { IsString, IsNotEmpty, IsOptional } from "class-validator";

export class AuthCallbackDto {
  @IsString()
  @IsNotEmpty()
  code!: string;

  @IsOptional()
  @IsString()
  state?: string;
}
import { UserRole, RpgStats } from "../../../../shared/types";

export class UserPublicDto {
  id!: string;
  login!: string;
  displayName!: string;
  imageUrl!: string | null;
  role!: UserRole;
  rpgStats!: RpgStats;
}

export class AuthResponseDto {
  accessToken!: string;
  user!: UserPublicDto;
}

export class SessionStatusDto {
  authenticated!: boolean;
  user!: UserPublicDto | null;
}
export class UserPublicDto {
  id!: string;
  login!: string;
  email!: string;
  imageUrl!: string | null;
}

export class AuthResponseDto {
  accessToken!: string;
  user!: UserPublicDto;
}

export class SessionStatusDto {
  authenticated!: boolean;
  user!: UserPublicDto | null;
}
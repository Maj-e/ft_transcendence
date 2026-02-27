// backend/services/friends/src/dto/friendship-action.dto.ts
//
// DTO validado para acciones sobre solicitudes de amistad
// (aceptar, rechazar, eliminar). Reemplaza el { userId: string } sin validar.

import { IsUUID } from "class-validator";

export class FriendshipActionDto {
  @IsUUID()
  userId!: string;
}

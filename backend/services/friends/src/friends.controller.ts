// backend/services/friends/src/friends.controller.ts
//
// FRIENDS CONTROLLER — API REST para gestión de amistades.

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { FriendsService } from "./friends.service";
import { CreateFriendshipDto } from "./dto/create-friendship.dto";

@Controller()
export class FriendsController {
  constructor(private readonly friendsService: FriendsService) {
    console.log("[friends] Controller initialized");
  }

  // ── Health ────────────────────────────────────────────────────────────────

  @Get("health")
  getHealth() {
    return {
      status: "ok",
      service: "friends",
      timestamp: Date.now(),
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // FRIEND REQUESTS
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * POST /request
   * Envía una solicitud de amistad.
   * Body: { requesterId: UUID, addresseeId: UUID }
   */
  @Post("request")
  @HttpCode(HttpStatus.CREATED)
  async sendRequest(@Body() dto: CreateFriendshipDto) {
    return this.friendsService.sendRequest(dto);
  }

  /**
   * PATCH /:id/accept
   * Acepta una solicitud de amistad.
   * Body: { userId: UUID } — el addressee que acepta.
   */
  @Patch(":id/accept")
  async acceptRequest(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: { userId: string },
  ) {
    return this.friendsService.acceptRequest(id, body.userId);
  }

  /**
   * PATCH /:id/reject
   * Rechaza una solicitud de amistad.
   * Body: { userId: UUID } — el addressee que rechaza.
   */
  @Patch(":id/reject")
  async rejectRequest(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: { userId: string },
  ) {
    return this.friendsService.rejectRequest(id, body.userId);
  }

  /**
   * DELETE /:id
   * Elimina una relación de amistad.
   * Body: { userId: UUID } — quien elimina (debe ser parte de la relación).
   */
  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeFriendship(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: { userId: string },
  ) {
    await this.friendsService.removeFriendship(id, body.userId);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // QUERIES
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * GET /user/:userId
   * Lista todos los amigos aceptados de un usuario.
   */
  @Get("user/:userId")
  async getFriends(@Param("userId", ParseUUIDPipe) userId: string) {
    return this.friendsService.getFriends(userId);
  }

  /**
   * GET /user/:userId/pending
   * Lista solicitudes pendientes recibidas por el usuario.
   */
  @Get("user/:userId/pending")
  async getPendingReceived(@Param("userId", ParseUUIDPipe) userId: string) {
    return this.friendsService.getPendingReceived(userId);
  }

  /**
   * GET /user/:userId/sent
   * Lista solicitudes pendientes enviadas por el usuario.
   */
  @Get("user/:userId/sent")
  async getPendingSent(@Param("userId", ParseUUIDPipe) userId: string) {
    return this.friendsService.getPendingSent(userId);
  }

  /**
   * GET /user/:userId/ids
   * Retorna solo los IDs de los amigos del usuario.
   */
  @Get("user/:userId/ids")
  async getFriendIds(@Param("userId", ParseUUIDPipe) userId: string) {
    return this.friendsService.getFriendIds(userId);
  }
}

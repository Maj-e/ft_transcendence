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
  UseGuards,
  Logger,
} from "@nestjs/common";
import { FriendsService } from "./friends.service";
import { CreateFriendshipDto } from "./dto/create-friendship.dto";
import { FriendshipActionDto } from "./dto/friendship-action.dto";
import { ServiceAuthGuard } from "./guards/service-auth.guard";

@Controller()
export class FriendsController {
  private readonly logger = new Logger(FriendsController.name);

  constructor(private readonly friendsService: FriendsService) {
    this.logger.log("Controller initialized");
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
  @UseGuards(ServiceAuthGuard)
  async sendRequest(@Body() dto: CreateFriendshipDto) {
    return this.friendsService.sendRequest(dto);
  }

  /**
   * PATCH /:id/accept
   * Acepta una solicitud de amistad.
   * Body: { userId: UUID } — el addressee que acepta.
   */
  @Patch(":id/accept")
  @UseGuards(ServiceAuthGuard)
  async acceptRequest(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: FriendshipActionDto,
  ) {
    return this.friendsService.acceptRequest(id, dto.userId);
  }

  /**
   * PATCH /:id/reject
   * Rechaza una solicitud de amistad.
   * Body: { userId: UUID } — el addressee que rechaza.
   */
  @Patch(":id/reject")
  @UseGuards(ServiceAuthGuard)
  async rejectRequest(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: FriendshipActionDto,
  ) {
    return this.friendsService.rejectRequest(id, dto.userId);
  }

  /**
   * DELETE /:id
   * Elimina una relación de amistad.
   * Body: { userId: UUID } — quien elimina (debe ser parte de la relación).
   */
  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(ServiceAuthGuard)
  async removeFriendship(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: FriendshipActionDto,
  ) {
    await this.friendsService.removeFriendship(id, dto.userId);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // QUERIES
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * GET /status/:userId/:otherUserId
   * Returns the friendship status between two users.
   * Used by Chat service to validate messaging permissions.
   */
  @Get("status/:userId/:otherUserId")
  @UseGuards(ServiceAuthGuard)
  async getStatus(
    @Param("userId", ParseUUIDPipe) userId: string,
    @Param("otherUserId", ParseUUIDPipe) otherUserId: string,
  ) {
    return this.friendsService.getRelationStatus(userId, otherUserId);
  }

  /**
   * GET /user/:userId
   * Lista todos los amigos aceptados de un usuario.
   */
  @Get("user/:userId")
  @UseGuards(ServiceAuthGuard)
  async getFriends(@Param("userId", ParseUUIDPipe) userId: string) {
    return this.friendsService.getFriends(userId);
  }

  /**
   * GET /user/:userId/pending
   * Lista solicitudes pendientes recibidas por el usuario.
   */
  @Get("user/:userId/pending")
  @UseGuards(ServiceAuthGuard)
  async getPendingReceived(@Param("userId", ParseUUIDPipe) userId: string) {
    return this.friendsService.getPendingReceived(userId);
  }

  /**
   * GET /user/:userId/sent
   * Lista solicitudes pendientes enviadas por el usuario.
   */
  @Get("user/:userId/sent")
  @UseGuards(ServiceAuthGuard)
  async getPendingSent(@Param("userId", ParseUUIDPipe) userId: string) {
    return this.friendsService.getPendingSent(userId);
  }

  /**
   * GET /user/:userId/ids
   * Retorna solo los IDs de los amigos del usuario.
   */
  @Get("user/:userId/ids")
  @UseGuards(ServiceAuthGuard)
  async getFriendIds(@Param("userId", ParseUUIDPipe) userId: string) {
    return this.friendsService.getFriendIds(userId);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // INTER-SERVICE: Cascade Delete
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * DELETE /user/:userId/all
   * Elimina TODAS las relaciones de amistad de un usuario.
   * Protegido por service-to-service authentication.
   * Llamado por el Users service al eliminar una cuenta.
   */
  @Delete("user/:userId/all")
  @HttpCode(HttpStatus.OK)
  @UseGuards(ServiceAuthGuard)
  async removeAllByUserId(@Param("userId", ParseUUIDPipe) userId: string) {
    const count = await this.friendsService.removeAllByUserId(userId);
    return { deleted: count, userId };
  }
}

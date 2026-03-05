// backend/services/player/src/player.controller.ts
//
// PLAYER CONTROLLER — API REST para Characters (RPG).

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseUUIDPipe,
  ParseEnumPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
  Logger,
  Query,
  BadRequestException,
  Headers,
  ForbiddenException,
} from "@nestjs/common";
import { PlayerService } from "./player.service";
import { CreateCharacterDto } from "./dto/create-character.dto";
import { UpdateCharacterDto } from "./dto/update-character.dto";
import { ClassName } from "./entities/character.entity";
import { ServiceAuthGuard } from "./guards/service-auth.guard";
import { CatalogType } from "./catalog/catalog.types";
import { UnlockElementDto } from "./dto/progression/unlock-element.dto";
import { EquipElementDto } from "./dto/progression/equip-element.dto";
import { UnequipElementDto } from "./dto/progression/unequip-element.dto";
import { CreateMyCharacterDto } from "./dto/create-my-character.dto";
import { SyncCustomizationPointsDto } from "./dto/sync-customization-points.dto";

@Controller()
export class PlayerController {
  private readonly logger = new Logger(PlayerController.name);

  constructor(private readonly playerService: PlayerService) {
    this.logger.log("Controller initialized");
  }

  private extractUserId(headers: Record<string, string | string[] | undefined>): string {
    const rawUserId = headers["x-user-id"];
    if (typeof rawUserId === "string" && rawUserId.trim().length > 0) {
      return rawUserId.trim();
    }

    const authHeader = headers.authorization;
    if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
      const token = authHeader.slice(7).trim();
      const parts = token.split(".");
      if (parts.length === 3) {
        try {
          const payloadJson = Buffer.from(parts[1], "base64url").toString("utf8");
          const payload = JSON.parse(payloadJson) as { sub?: string };
          if (typeof payload.sub === "string" && payload.sub.length > 0) {
            return payload.sub;
          }
        } catch {
          // fallback to explicit header error below
        }
      }
    }

    throw new BadRequestException(
      "User identity is required: send x-user-id or Bearer JWT with sub",
    );
  }

  private async ensureOwner(characterId: string, userId: string): Promise<void> {
    const character = await this.playerService.findById(characterId);
    if (character.userId !== userId) {
      throw new ForbiddenException("Cannot access another user's character");
    }
  }

  // ── Health ────────────────────────────────────────────────────────────────

  @Get("health")
  getHealth() {
    return {
      status: "ok",
      service: "player",
      timestamp: Date.now(),
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // CREATE CHARACTER
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * POST /characters
   * Crea un Character con stats iniciales según la clase.
   * Un usuario puede tener múltiples characters sin límite de clase.
   * Llamado por el frontend cuando el usuario crea un personaje desde /heroes.
   */
  @Post("characters")
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(ServiceAuthGuard)
  async createCharacter(@Body() dto: CreateCharacterDto) {
    return this.playerService.createCharacter(dto);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // CRUD REST
  // ══════════════════════════════════════════════════════════════════════════

  @Get("characters")
  @UseGuards(ServiceAuthGuard)
  async findAll() {
    return this.playerService.findAll();
  }

  @Get("characters/:id")
  @UseGuards(ServiceAuthGuard)
  async findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.playerService.findById(id);
  }

  /**
   * GET /characters/by-user/:userId
   * Obtiene TODOS los characters de un Account userId.
   * Retorna un array (sin límite de cantidad).
   */
  @Get("characters/by-user/:userId")
  @UseGuards(ServiceAuthGuard)
  async findByUserId(@Param("userId", ParseUUIDPipe) userId: string) {
    return this.playerService.findByUserId(userId);
  }

  /**
   * GET /characters/by-user/:userId/class/:className
   * Obtiene todos los characters de un usuario filtrados por clase.
   * Retorna un array.
   */
  @Get("characters/by-user/:userId/class/:className")
  @UseGuards(ServiceAuthGuard)
  async findByUserIdAndClass(
    @Param("userId", ParseUUIDPipe) userId: string,
    @Param("className", new ParseEnumPipe(ClassName)) className: ClassName,
  ) {
    return this.playerService.findByUserIdAndClass(userId, className);
  }

  @Patch("characters/:id")
  @UseGuards(ServiceAuthGuard)
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateCharacterDto,
  ) {
    return this.playerService.update(id, dto);
  }

  @Delete("characters/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(ServiceAuthGuard)
  async remove(@Param("id", ParseUUIDPipe) id: string) {
    await this.playerService.remove(id);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // INTER-SERVICE: Cascade Delete
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * DELETE /by-user/:userId
   * Elimina TODOS los characters de un usuario.
   * Protegido por service-to-service authentication.
   * Llamado por el Users service al eliminar una cuenta.
   */
  @Delete("by-user/:userId")
  @HttpCode(HttpStatus.OK)
  @UseGuards(ServiceAuthGuard)
  async removeByUserId(@Param("userId", ParseUUIDPipe) userId: string) {
    const count = await this.playerService.removeByUserId(userId);
    return { deleted: count, userId };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // Catalog + progression endpoints
  // ══════════════════════════════════════════════════════════════════════════

  @Post("catalog/reload")
  @HttpCode(HttpStatus.OK)
  reloadCatalog() {
    this.playerService.reloadCatalog();
    return { message: "Catalog reloaded successfully" };
  }

  @Get("catalog")
  getCatalog(
    @Query("type") type?: CatalogType,
    @Query("className") className?: ClassName,
  ) {
    if (type && !Object.values(CatalogType).includes(type)) {
      throw new BadRequestException(`Invalid catalog type: ${type}`);
    }
    if (className && !Object.values(ClassName).includes(className)) {
      throw new BadRequestException(`Invalid className: ${className}`);
    }
    return this.playerService.listCatalog(type, className);
  }

  @Get("catalog/:type/:id")
  getCatalogElement(
    @Param("type", new ParseEnumPipe(CatalogType)) type: CatalogType,
    @Param("id") id: string,
  ) {
    return this.playerService.getCatalogElement(type, id);
  }

  @Get("classes/base-stats")
  getClassBaseStats() {
    return this.playerService.getClassBaseStats();
  }

  @Get("characters/:id/progression")
  @UseGuards(ServiceAuthGuard)
  getProgression(@Param("id", ParseUUIDPipe) id: string) {
    return this.playerService.getProgressionSnapshot(id);
  }

  @Get("characters/:id/stats")
  @UseGuards(ServiceAuthGuard)
  getCharacterStats(@Param("id", ParseUUIDPipe) id: string) {
    return this.playerService.getCharacterStatBreakdown(id);
  }

  @Get("characters/:id/stats/:stat")
  @UseGuards(ServiceAuthGuard)
  getCharacterSingleStat(
    @Param("id", ParseUUIDPipe) id: string,
    @Param("stat") stat: string,
  ) {
    return this.playerService.getCharacterSingleStatBreakdown(id, stat);
  }

  @Post("characters/:id/unlock")
  @UseGuards(ServiceAuthGuard)
  unlockElement(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UnlockElementDto,
  ) {
    return this.playerService.unlockElement(id, dto);
  }

  @Post("characters/:id/equip")
  @UseGuards(ServiceAuthGuard)
  equipElement(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: EquipElementDto,
  ) {
    return this.playerService.equipElement(id, dto);
  }

  @Post("characters/:id/unequip")
  @UseGuards(ServiceAuthGuard)
  unequipElement(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UnequipElementDto,
  ) {
    return this.playerService.unequipElement(id, dto);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // Frontend self-service routes (header auth: x-user-id / Bearer JWT)
  // ══════════════════════════════════════════════════════════════════════════

  @Post("me/characters")
  @HttpCode(HttpStatus.CREATED)
  async createMyCharacter(
    @Body() dto: CreateMyCharacterDto,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const userId = this.extractUserId(headers);
    return this.playerService.createCharacter({
      userId,
      name: dto.name,
      className: dto.className,
    });
  }

  @Get("me/characters")
  async listMyCharacters(@Headers() headers: Record<string, string | string[] | undefined>) {
    const userId = this.extractUserId(headers);
    return this.playerService.findByUserId(userId);
  }

  @Delete("me/characters/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteMyCharacter(
    @Param("id", ParseUUIDPipe) id: string,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const userId = this.extractUserId(headers);
    await this.ensureOwner(id, userId);
    await this.playerService.remove(id);
  }

  @Get("me/characters/:id/progression")
  async getMyProgression(
    @Param("id", ParseUUIDPipe) id: string,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const userId = this.extractUserId(headers);
    await this.ensureOwner(id, userId);
    return this.playerService.getProgressionSnapshot(id);
  }

  @Get("me/characters/:id/name")
  async getCharacterName(
    @Param("id", ParseUUIDPipe) id: string,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const userId = this.extractUserId(headers);
    await this.ensureOwner(id, userId);
    return this.playerService.getCharacterName(id);
  }

  @Get("me/characters/:id/stats")
  async getMyCharacterStats(
    @Param("id", ParseUUIDPipe) id: string,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const userId = this.extractUserId(headers);
    await this.ensureOwner(id, userId);
    return this.playerService.getCharacterStatBreakdown(id);
  }

  @Get("me/characters/:id/stats/:stat")
  async getMyCharacterSingleStat(
    @Param("id", ParseUUIDPipe) id: string,
    @Param("stat") stat: string,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const userId = this.extractUserId(headers);
    await this.ensureOwner(id, userId);
    return this.playerService.getCharacterSingleStatBreakdown(id, stat);
  }

  @Post("me/characters/:id/unlock")
  async unlockMyElement(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UnlockElementDto,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const userId = this.extractUserId(headers);
    await this.ensureOwner(id, userId);
    return this.playerService.unlockElement(id, dto);
  }

  @Post("me/characters/:id/equip")
  async equipMyElement(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: EquipElementDto,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const userId = this.extractUserId(headers);
    await this.ensureOwner(id, userId);
    return this.playerService.equipElement(id, dto);
  }

  @Post("me/characters/:id/unequip")
  async unequipMyElement(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UnequipElementDto,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const userId = this.extractUserId(headers);
    await this.ensureOwner(id, userId);
    return this.playerService.unequipElement(id, dto);
  }

  @Post("me/characters/:id/sell")
  async sellMyElement(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UnequipElementDto,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const userId = this.extractUserId(headers);
    await this.ensureOwner(id, userId);
    return this.playerService.sellElement(id, dto);
  }

  @Patch("characters/by-user/:userId/customization-points")
  @UseGuards(ServiceAuthGuard)
  async syncCustomizationPoints(
    @Param("userId", ParseUUIDPipe) userId: string,
    @Body() dto: SyncCustomizationPointsDto,
  ) {
    return this.playerService.syncCustomizationPointsForUser(
      userId,
      dto.maxCustomizationPoints,
    );
  }

}

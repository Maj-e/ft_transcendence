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
} from "@nestjs/common";
import { PlayerService } from "./player.service";
import { CreateCharacterDto } from "./dto/create-character.dto";
import { UpdateCharacterDto } from "./dto/update-character.dto";
import { ClassName } from "./entities/character.entity";
import { ServiceAuthGuard } from "./guards/service-auth.guard";

@Controller()
export class PlayerController {
  private readonly logger = new Logger(PlayerController.name);

  constructor(private readonly playerService: PlayerService) {
    this.logger.log("Controller initialized");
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
   * Llamado por el AuthService al primer login (fighter por defecto)
   * y por el frontend/game para crear characters adicionales.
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
}

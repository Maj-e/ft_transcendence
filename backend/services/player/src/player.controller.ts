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
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { PlayerService } from "./player.service";
import { CreateCharacterDto } from "./dto/create-character.dto";
import { UpdateCharacterDto } from "./dto/update-character.dto";
import { ClassName } from "./entities/character.entity";

@Controller()
export class PlayerController {
  constructor(private readonly playerService: PlayerService) {
    console.log("[player] Controller initialized");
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
  async createCharacter(@Body() dto: CreateCharacterDto) {
    return this.playerService.createCharacter(dto);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // CRUD REST
  // ══════════════════════════════════════════════════════════════════════════

  @Get("characters")
  async findAll() {
    return this.playerService.findAll();
  }

  @Get("characters/:id")
  async findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.playerService.findById(id);
  }

  /**
   * GET /characters/by-user/:userId
   * Obtiene TODOS los characters de un Account userId.
   * Retorna un array (sin límite de cantidad).
   */
  @Get("characters/by-user/:userId")
  async findByUserId(@Param("userId", ParseUUIDPipe) userId: string) {
    return this.playerService.findByUserId(userId);
  }

  /**
   * GET /characters/by-user/:userId/class/:className
   * Obtiene todos los characters de un usuario filtrados por clase.
   * Retorna un array.
   */
  @Get("characters/by-user/:userId/class/:className")
  async findByUserIdAndClass(
    @Param("userId", ParseUUIDPipe) userId: string,
    @Param("className") className: ClassName,
  ) {
    return this.playerService.findByUserIdAndClass(userId, className);
  }

  @Patch("characters/:id")
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateCharacterDto,
  ) {
    return this.playerService.update(id, dto);
  }

  @Delete("characters/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param("id", ParseUUIDPipe) id: string) {
    await this.playerService.remove(id);
  }
}

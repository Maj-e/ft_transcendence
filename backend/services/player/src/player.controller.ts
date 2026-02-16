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
  // CREATE CHARACTER — Auth → Player (primer login)
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * POST /characters
   * Llamado por el AuthService cuando un usuario se registra por primera vez.
   * Crea un Character con stats iniciales según la clase.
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
   * Obtiene el character asociado a un Account userId.
   */
  @Get("characters/by-user/:userId")
  async findByUserId(@Param("userId", ParseUUIDPipe) userId: string) {
    return this.playerService.findByUserId(userId);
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

// backend/services/users/src/users.controller.ts
//
// ACCOUNTS CONTROLLER — API REST para identidad / datos de 42.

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
import { AccountsService } from "./users.service";
import { CreateAccountDto } from "./dto/create-account.dto";
import { UpdateAccountDto } from "./dto/update-account.dto";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { UploadAvatarDto } from "./dto/upload-avatar.dto";

@Controller()
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {
    console.log("[accounts] Controller initialized");
  }

  // ── Health ────────────────────────────────────────────────────────────────

  @Get("health")
  getHealth() {
    return {
      status: "ok",
      service: "accounts",
      timestamp: Date.now(),
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ENDPOINT PRINCIPAL: Auth → Accounts
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * POST /find-or-create
   * Llamado por el AuthService tras un login exitoso en 42.
   * Retorna { account, isNew } para que Auth sepa si hay que crear un Character.
   */
  @Post("find-or-create")
  @HttpCode(HttpStatus.OK)
  async findOrCreate(@Body() dto: CreateAccountDto) {
    return this.accountsService.findOrCreate(dto);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // CRUD REST
  // ══════════════════════════════════════════════════════════════════════════

  @Get()
  async findAll() {
    return this.accountsService.findAll();
  }

  @Get(":id")
  async findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.accountsService.findById(id);
  }

  @Get("by-ft-id/:ftId")
  async findByFtId(@Param("ftId") ftId: string) {
    return this.accountsService.findByFtId(Number(ftId));
  }

  @Get("by-login/:login")
  async findByLogin(@Param("login") login: string) {
    return this.accountsService.findByLogin(login);
  }

  @Get(":id/points-info")
  async getUserPointsInfo(@Param("id", ParseUUIDPipe) id: string) {
    const user = await this.accountsService.findById(id);

    return {
      coalition: user.profileData.coalition,
      projectScores: user.profileData.projectScores
    };
  }

  @Patch(":id")
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateAccountDto,
  ) {
    return this.accountsService.update(id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param("id", ParseUUIDPipe) id: string) {
    await this.accountsService.remove(id);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // USER MANAGEMENT: Profile, Avatar, Online Status
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * PATCH /:id/profile
   * Actualiza statusMessage del usuario.
   */
  @Patch(":id/profile")
  async updateProfile(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.accountsService.updateProfile(id, dto);
  }

  /**
   * POST /:id/avatar
   * Sube un avatar personalizado (base64 data URI).
   */
  @Post(":id/avatar")
  @HttpCode(HttpStatus.OK)
  async uploadAvatar(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UploadAvatarDto,
  ) {
    return this.accountsService.uploadAvatar(id, dto.avatar);
  }

  /**
   * DELETE /:id/avatar
   * Elimina el avatar personalizado, revirtiendo al avatar de la intra.
   */
  @Delete(":id/avatar")
  @HttpCode(HttpStatus.OK)
  async removeAvatar(@Param("id", ParseUUIDPipe) id: string) {
    return this.accountsService.removeAvatar(id);
  }

  /**
   * PATCH /:id/heartbeat
   * Actualiza lastSeenAt para tracking de estado online.
   */
  @Patch(":id/heartbeat")
  async heartbeat(@Param("id", ParseUUIDPipe) id: string) {
    return this.accountsService.heartbeat(id);
  }

  /**
   * GET /:id/public-profile
   * Retorna perfil público con avatar resuelto y estado online.
   */
  @Get(":id/public-profile")
  async getPublicProfile(@Param("id", ParseUUIDPipe) id: string) {
    return this.accountsService.getPublicProfile(id);
  }

  /**
   * POST /online-status
   * Retorna estado online de múltiples usuarios.
   * Body: { userIds: string[] }
   */
  @Post("online-status")
  @HttpCode(HttpStatus.OK)
  async getOnlineStatus(@Body() body: { userIds: string[] }) {
    return this.accountsService.getOnlineStatus(body.userIds ?? []);
  }
}

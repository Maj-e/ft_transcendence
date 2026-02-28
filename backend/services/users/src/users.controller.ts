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
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
  Logger,
} from "@nestjs/common";
import { ThrottlerGuard, Throttle } from "@nestjs/throttler";
import { AccountsService } from "./users.service";
import { CreateAccountDto } from "./dto/create-account.dto";
import { UpdateAccountDto } from "./dto/update-account.dto";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { UploadAvatarDto } from "./dto/upload-avatar.dto";
import { CompleteRegistrationDto } from "./dto/complete-registration.dto";
import { LoginLocalDto } from "./dto/login-local.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { OnlineStatusDto } from "./dto/online-status.dto";
import { UpdatePrivacySettingsDto } from "./dto/update-privacy-settings.dto";
import { ServiceAuthGuard } from "./guards/service-auth.guard";

@Controller()
export class AccountsController {
  private readonly logger = new Logger(AccountsController.name);

  constructor(private readonly accountsService: AccountsService) {
    this.logger.log("Controller initialized");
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
   * Protegido por service-to-service authentication.
   * Retorna { account, isNew } para que Auth sepa si hay que crear un Character.
   */
  @Post("find-or-create")
  @HttpCode(HttpStatus.OK)
  @UseGuards(ServiceAuthGuard)
  async findOrCreate(@Body() dto: CreateAccountDto) {
    return this.accountsService.findOrCreate(dto);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // LOCAL AUTH ENDPOINTS (42-only Email/Password)
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * PATCH /complete-registration
   * Completa el registro de un usuario validado por 42 OAuth2 asignándole
   * una contraseña local. Solo funciona si:
   * - El usuario existe (creado previamente por OAuth2 callback de 42)
   * - Aún no tiene password (registrationComplete === false)
   */
  @Patch("complete-registration")
  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard)
  @Throttle({ auth: { ttl: 60_000, limit: 3 } })
  async completeRegistration(@Body() dto: CompleteRegistrationDto) {
    return this.accountsService.completeRegistration(dto);
  }

  /**
   * POST /login-local
   * Login por Email/Password. Restringido a estudiantes de 42 que
   * completaron el registro (fueron validados por OAuth2 + asignaron password).
   */
  @Post("login-local")
  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard)
  @Throttle({ auth: { ttl: 60_000, limit: 5 } })
  async loginLocal(@Body() dto: LoginLocalDto) {
    return this.accountsService.validateLocalLogin(dto);
  }

  /**
   * GET /:id/registration-status
   * Consulta si un usuario tiene la registración completa.
   * Llamado por el Auth service tras el callback de 42.
   */
  @Get(":id/registration-status")
  @UseGuards(ServiceAuthGuard)
  async getRegistrationStatus(@Param("id", ParseUUIDPipe) id: string) {
    return this.accountsService.getRegistrationStatus(id);
  }

  /**
   * PATCH /change-password
   * Cambia la contraseña de un usuario que ya completó el registro.
   * Requiere la contraseña actual para verificar identidad.
   */
  @Patch("change-password")
  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard)
  @Throttle({ auth: { ttl: 60_000, limit: 3 } })
  async changePassword(@Body() dto: ChangePasswordDto) {
    return this.accountsService.changePassword(
      dto.userId,
      dto.currentPassword,
      dto.newPassword,
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // CRUD REST
  // ══════════════════════════════════════════════════════════════════════════

  @Get()
  @UseGuards(ServiceAuthGuard)
  async findAll() {
    return this.accountsService.findAll();
  }

  @Get(":id")
  @UseGuards(ServiceAuthGuard)
  async findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.accountsService.findById(id);
  }

  @Get("by-ft-id/:ftId")
  @UseGuards(ServiceAuthGuard)
  async findByFtId(@Param("ftId", ParseIntPipe) ftId: number) {
    return this.accountsService.findByFtId(ftId);
  }

  @Get("by-login/:login")
  @UseGuards(ServiceAuthGuard)
  async findByLogin(@Param("login") login: string) {
    return this.accountsService.findByLogin(login);
  }

  @Get(":id/points-info")
  @UseGuards(ServiceAuthGuard)
  async getUserPointsInfo(@Param("id", ParseUUIDPipe) id: string) {
    const user = await this.accountsService.findById(id);

    return {
      coalition: user.profileData?.coalition ?? null,
      projectScores: user.profileData?.projectScores ?? {},
    };
  }

  @Patch(":id")
  @UseGuards(ServiceAuthGuard)
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateAccountDto,
  ) {
    return this.accountsService.update(id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(ServiceAuthGuard)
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
  @UseGuards(ServiceAuthGuard)
  async updateProfile(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.accountsService.updateProfile(id, dto);
  }

  /**
   * PATCH /:id/privacy-settings
   * Actualiza las preferencias de privacidad del perfil.
   */
  @Patch(":id/privacy-settings")
  @UseGuards(ServiceAuthGuard)
  async updatePrivacySettings(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdatePrivacySettingsDto,
  ) {
    return this.accountsService.updatePrivacySettings(id, dto);
  }

  /**
   * POST /:id/avatar
   * Sube un avatar personalizado (base64 data URI).
   */
  @Post(":id/avatar")
  @HttpCode(HttpStatus.OK)
  @UseGuards(ServiceAuthGuard)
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
  @UseGuards(ServiceAuthGuard)
  async removeAvatar(@Param("id", ParseUUIDPipe) id: string) {
    return this.accountsService.removeAvatar(id);
  }

  /**
   * PATCH /:id/heartbeat
   * Actualiza lastSeenAt para tracking de estado online.
   */
  @Patch(":id/heartbeat")
  @UseGuards(ServiceAuthGuard)
  async heartbeat(@Param("id", ParseUUIDPipe) id: string) {
    return this.accountsService.heartbeat(id);
  }

  /**
   * GET /:id/public-profile
   * Retorna perfil público con avatar resuelto y estado online.
   */
  @Get(":id/public-profile")
  @UseGuards(ServiceAuthGuard)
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
  @UseGuards(ServiceAuthGuard)
  async getOnlineStatus(@Body() dto: OnlineStatusDto) {
    return this.accountsService.getOnlineStatus(dto.userIds);
  }
}

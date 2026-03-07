// backend/services/users/src/users.service.ts
//
// ACCOUNTS SERVICE — Gestiona identidad y datos crudos de 42.
// NO contiene lógica RPG: eso pertenece al Player service.

import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
  InternalServerErrorException,
  Logger,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import * as bcrypt from "bcrypt";
import { UserAccountEntity } from "./entities/user-account.entity";
import type { PrivacySettingsJson } from "./entities/user-account.entity";
import { CreateAccountDto } from "./dto/create-account.dto";
import { UpdateAccountDto } from "./dto/update-account.dto";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { CompleteRegistrationDto } from "./dto/complete-registration.dto";
import { LoginLocalDto } from "./dto/login-local.dto";
import { PublicProfileResponseDto } from "./dto/public-profile-response.dto";
import { UpdatePrivacySettingsDto } from "./dto/update-privacy-settings.dto";
import { calculateCustomizationPoints } from "@game/logic";
import { CascadeCleanupService } from "./services/cascade-cleanup.service";

/** Umbral para considerar a un usuario "online" (5 minutos). */
const ONLINE_THRESHOLD_MS = 5 * 60 * 1000;

// ── Configurables via env (W1 + W4) ────────────────────────────────────────
const BCRYPT_SALT_ROUNDS = Math.max(
  10,
  Math.min(14, Number(process.env.BCRYPT_SALT_ROUNDS) || 12),
);
const MAX_FAILED_ATTEMPTS = Math.max(
  3,
  Number(process.env.LOCKOUT_MAX_ATTEMPTS) || 5,
);
const LOCKOUT_DURATION_MS = Math.max(
  60_000,
  Number(process.env.LOCKOUT_DURATION_MS) || 15 * 60 * 1000,
);

type CustomizationPointsData = {
  total: number;
  breakdown: Record<string, number>;
};

@Injectable()
export class AccountsService {
  private readonly logger = new Logger(AccountsService.name);

  constructor(
    @InjectRepository(UserAccountEntity)
    private readonly accountRepo: Repository<UserAccountEntity>,
    private readonly cascadeCleanup: CascadeCleanupService,
  ) {}

  // ══════════════════════════════════════════════════════════════════════════
  // FIND OR CREATE  —  Punto de entrada principal desde AuthService
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Busca una cuenta por ftId.
   * Si existe → actualiza profileData + lastLoginAt.
   * Si no existe → la crea.
   * Retorna { account, isNew } para que Auth sepa el estado del usuario.
   * NOTA: Ya no se crea un personaje automáticamente al registrarse.
   */
  async findOrCreate(
    dto: CreateAccountDto,
  ): Promise<{ account: UserAccountEntity; isNew: boolean }> {
    const existing = await this.accountRepo.findOne({
      where: { ftId: dto.ftId },
    });

    if (existing) {
      const account = await this.updateOnLogin(existing, dto);
      return { account, isNew: false };
    }

    const account = await this.createAccount(dto);
    return { account, isNew: true };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // CRUD
  // ══════════════════════════════════════════════════════════════════════════

  async findAll(): Promise<UserAccountEntity[]> {
    return this.accountRepo.find({ order: { createdAt: "DESC" } });
  }

  async findById(id: string): Promise<UserAccountEntity> {
    const account = await this.accountRepo.findOne({ where: { id } });
    if (!account) {
      throw new NotFoundException(`Account ${id} not found`);
    }
    return account;
  }

  async findByFtId(ftId: number): Promise<UserAccountEntity | null> {
    return this.accountRepo.findOne({ where: { ftId } });
  }

  async findByLogin(login: string): Promise<UserAccountEntity | null> {
    return this.accountRepo.findOne({ where: { login } });
  }

  async update(id: string, dto: UpdateAccountDto): Promise<UserAccountEntity> {
    const account = await this.findById(id);

    // Defense-in-depth: strip server-controlled fields from profileData
    // even if they somehow bypass DTO validation.
    if (dto.profileData) {
      const serverOnlyKeys = [
        "isStaff",
        "wallet",
        "correctionPoints",
        "cursusLevel",
        "approvedProjects",
        "projectScores",
      ];
      for (const key of serverOnlyKeys) {
        delete (dto.profileData as any)[key];
      }
      // Merge into existing profileData to preserve server-controlled fields
      account.profileData = { ...account.profileData, ...dto.profileData };
      const { profileData: _, ...rest } = dto;
      Object.assign(account, rest);
    } else {
      Object.assign(account, dto);
    }

    return this.accountRepo.save(account);
  }

  async remove(id: string): Promise<void> {
    const account = await this.findById(id);

    // Cascade: limpiar datos del usuario en otros servicios antes de borrar
    await this.cascadeCleanup.onUserDeleted(id);

    await this.accountRepo.remove(account);
    this.logger.log(`Deleted account ${id} (${account.login}) with cascade cleanup`);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // USER MANAGEMENT: Profile, Avatar, Online Status
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Actualiza el statusMessage del perfil del usuario.
   */
  async updateProfile(
    id: string,
    dto: UpdateProfileDto,
  ): Promise<UserAccountEntity> {
    const account = await this.findById(id);
    if (dto.statusMessage !== undefined) {
      account.statusMessage = dto.statusMessage;
    }
    return this.accountRepo.save(account);
  }

  /**
   * Sube un avatar personalizado (base64 data URI).
   * Reemplaza el avatar intra (imageUrl) con uno custom.
   */
  async uploadAvatar(id: string, avatarData: string): Promise<UserAccountEntity> {
    const account = await this.findById(id);
    account.customAvatar = avatarData;
    return this.accountRepo.save(account);
  }

  /**
   * Elimina el avatar personalizado, revirtiendo al avatar de la intra.
   */
  async removeAvatar(id: string): Promise<UserAccountEntity> {
    const account = await this.findById(id);
    account.customAvatar = null;
    return this.accountRepo.save(account);
  }

  /**
   * Actualiza el heartbeat del usuario (lastSeenAt) para tracking de estado online.
   */
  async heartbeat(id: string): Promise<{ online: true; lastSeenAt: Date }> {
    const account = await this.findById(id);
    account.lastSeenAt = new Date();
    await this.accountRepo.save(account);
    return { online: true, lastSeenAt: account.lastSeenAt };
  }

  /**
   * Verifica si un usuario está online basándose en lastSeenAt.
   */
  isOnline(account: UserAccountEntity): boolean {
    if (!account.lastSeenAt) return false;
    return Date.now() - account.lastSeenAt.getTime() < ONLINE_THRESHOLD_MS;
  }

  /**
   * Retorna un perfil público con estado online y avatar resuelto.
   */
  async getPublicProfile(id: string): Promise<PublicProfileResponseDto> {
    const account = await this.findById(id);
    const cp = this.resolveCustomizationPoints(account.profileData?.approvedProjects);
    return PublicProfileResponseDto.fromEntity(
      { ...account, customizationPoints: cp.total },
      this.isOnline(account),
      cp.breakdown,
    );
  }

  /**
   * Actualiza las preferencias de privacidad del usuario.
   * Solo merge parcial: los campos no enviados se mantienen.
   */
  async updatePrivacySettings(
    id: string,
    dto: UpdatePrivacySettingsDto,
  ): Promise<{ privacySettings: PrivacySettingsJson }> {
    const account = await this.findById(id);
    account.privacySettings = {
      ...account.privacySettings,
      ...dto,
    };
    await this.accountRepo.save(account);
    this.logger.log(`Privacy settings updated for: ${account.login} (${account.id})`);
    return { privacySettings: account.privacySettings };
  }

  /**
   * Retorna el estado online de múltiples usuarios por sus IDs.
   */
  async getOnlineStatus(
    userIds: string[],
  ): Promise<Array<{ userId: string; online: boolean; lastSeenAt: Date | null }>> {
    if (!userIds.length) return [];
    const accounts = await this.accountRepo
      .createQueryBuilder("a")
      .select(["a.id", "a.lastSeenAt"])
      .where("a.id IN (:...ids)", { ids: userIds })
      .getMany();

    const map = new Map<string, UserAccountEntity>(
      accounts.map((a: UserAccountEntity) => [a.id, a] as [string, UserAccountEntity]),
    );
    return userIds.map((uid) => {
      const a = map.get(uid);
      return {
        userId: uid,
        online: a?.lastSeenAt
          ? Date.now() - a.lastSeenAt.getTime() < ONLINE_THRESHOLD_MS
          : false,
        lastSeenAt: a?.lastSeenAt ?? null,
      };
    });
  }

  // ══════════════════════════════════════════════════════════════════════════
  // LOCAL AUTH: Complete Registration + Login
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Completa el registro de un usuario validado por OAuth2 (42).
   * Hashea la contraseña y la almacena. Solo funciona si:
   * 1. El usuario existe (fue creado por el flujo OAuth2 de 42).
   * 2. Aún no tiene contraseña asignada (registrationComplete === false).
   */
  async completeRegistration(
    dto: CompleteRegistrationDto,
  ): Promise<{ account: UserAccountEntity; message: string }> {
    // Buscar el usuario incluyendo el campo password (excluido por default)
    const account = await this.accountRepo
      .createQueryBuilder("account")
      .addSelect("account.password")
      .where("account.id = :id", { id: dto.userId })
      .getOne();

    if (!account) {
      throw new NotFoundException(
        `Account ${dto.userId} not found. User must authenticate via 42 OAuth2 first.`,
      );
    }

    if (account.registrationComplete) {
      throw new BadRequestException(
        "Registration already completed. Password has already been set.",
      );
    }

    // Hash the password with bcrypt (12 salt rounds)
    account.password = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);
    account.registrationComplete = true;
    account.acceptedTermsAt = new Date();

    const saved = await this.accountRepo.save(account);
    this.logger.log(`Registration completed for: ${saved.login} (${saved.id})`);

    // Remove password from returned object
    const { password: _, ...safeAccount } = saved as any;
    return {
      account: safeAccount as UserAccountEntity,
      message: "Registration completed successfully. You can now login with email/password.",
    };
  }

  /**
   * Login local: verifica email + password.
   * Solo funciona para usuarios con registro completo (validados por 42 + password asignado).
   * Incluye protección contra fuerza bruta: lockout tras N intentos fallidos.
   * Retorna la cuenta si las credenciales son válidas.
   */
  async validateLocalLogin(
    dto: LoginLocalDto,
  ): Promise<UserAccountEntity> {
    // Buscar por email incluyendo password + lockout fields (select: false)
    const account = await this.accountRepo
      .createQueryBuilder("account")
      .addSelect("account.password")
      .addSelect("account.failedLoginAttempts")
      .addSelect("account.lockedUntil")
      .where("account.email = :email", { email: dto.email })
      .getOne();

    if (!account) {
      // Mensaje genérico para no revelar existencia de cuentas
      throw new UnauthorizedException("Invalid email or password");
    }

    // ── Account lockout check ──
    if (account.lockedUntil && account.lockedUntil > new Date()) {
      const remainingMs = account.lockedUntil.getTime() - Date.now();
      const remainingMin = Math.ceil(remainingMs / 60_000);
      throw new ForbiddenException(
        `Account is locked due to too many failed login attempts. Try again in ${remainingMin} minute(s).`,
      );
    }

    // If lockout has expired, reset
    if (account.lockedUntil && account.lockedUntil <= new Date()) {
      account.failedLoginAttempts = 0;
      account.lockedUntil = null;
    }

    if (!account.registrationComplete || !account.password) {
      throw new ForbiddenException(
        "Registration is incomplete. Please complete your registration by setting a password after authenticating with 42.",
      );
    }

    const isPasswordValid = await bcrypt.compare(dto.password, account.password);
    if (!isPasswordValid) {
      // ── Increment failed attempts ──
      account.failedLoginAttempts = (account.failedLoginAttempts ?? 0) + 1;

      if (account.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        account.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MS);
        await this.accountRepo.save(account);
        this.logger.warn(
          `Account locked for ${account.login} after ${MAX_FAILED_ATTEMPTS} failed attempts`,
        );
        throw new ForbiddenException(
          `Account locked after ${MAX_FAILED_ATTEMPTS} failed attempts. Try again in 15 minutes.`,
        );
      }

      await this.accountRepo.save(account);
      throw new UnauthorizedException("Invalid email or password");
    }

    // ── Successful login: reset lockout counters ──
    account.failedLoginAttempts = 0;
    account.lockedUntil = null;
    account.lastLoginAt = new Date();
    await this.accountRepo.save(account);

    // Retornar sin campos sensibles
    const {
      password: _pw,
      failedLoginAttempts: _fla,
      lockedUntil: _lu,
      ...safeAccount
    } = account as any;
    this.logger.log(`Local login successful: ${account.login} (${account.id})`);
    return safeAccount as UserAccountEntity;
  }

  /**
   * Verifica si un usuario tiene el registro completo.
   * Usado por el Auth service para decidir el flujo tras el callback de 42.
   */
  async getRegistrationStatus(userId: string): Promise<{
    registrationComplete: boolean;
    hasPassword: boolean;
  }> {
    const account = await this.accountRepo
      .createQueryBuilder("account")
      .addSelect("account.password")
      .where("account.id = :id", { id: userId })
      .getOne();

    if (!account) {
      throw new NotFoundException(`Account ${userId} not found`);
    }

    return {
      registrationComplete: account.registrationComplete,
      hasPassword: !!account.password,
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PASSWORD CHANGE (for users who already have a password)
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Cambia la contraseña de un usuario que ya completó el registro.
   * Requiere la contraseña actual para verificar la identidad.
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    const account = await this.accountRepo
      .createQueryBuilder("account")
      .addSelect("account.password")
      .where("account.id = :id", { id: userId })
      .getOne();

    if (!account) {
      throw new NotFoundException(`Account ${userId} not found`);
    }

    if (!account.registrationComplete || !account.password) {
      throw new BadRequestException(
        "Cannot change password: registration is not complete.",
      );
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, account.password);
    if (!isValid) {
      throw new UnauthorizedException("Current password is incorrect");
    }

    // Prevent reusing the same password
    const isSame = await bcrypt.compare(newPassword, account.password);
    if (isSame) {
      throw new BadRequestException(
        "New password must be different from the current password.",
      );
    }

    // Hash and save new password
    account.password = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);
    await this.accountRepo.save(account);

    this.logger.log(`Password changed for: ${account.login} (${account.id})`);
    return { message: "Password changed successfully." };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // HELPERS PRIVADOS
  // ══════════════════════════════════════════════════════════════════════════

  private async createAccount(
    dto: CreateAccountDto,
  ): Promise<UserAccountEntity> {
    try {
      const cp = this.resolveCustomizationPoints(dto.profileData?.approvedProjects);
      const account = this.accountRepo.create({
        ftId: dto.ftId,
        login: dto.login,
        email: dto.email,
        imageUrl: dto.imageUrl ?? null,
        profileData: dto.profileData,
        lastLoginAt: new Date(),
        customizationPoints: cp.total,
      });

      const saved = await this.accountRepo.save(account);
      this.logger.log(`Created account: ${saved.login} (${saved.id})`);
      return saved;
    } catch (error: any) {
      if (error.code === "23505") {
        throw new ConflictException(
          `Account with ftId ${dto.ftId} or login ${dto.login} already exists`,
        );
      }
      this.logger.error("Failed to create account:", error.stack);
      throw new InternalServerErrorException("Failed to create account");
    }
  }

  private async updateOnLogin(
    account: UserAccountEntity,
    dto: CreateAccountDto,
  ): Promise<UserAccountEntity> {
    account.email = dto.email;
    account.imageUrl = dto.imageUrl ?? account.imageUrl;
    account.profileData = {
      ...dto.profileData,
      approvedProjects: dto.profileData.approvedProjects ?? [],
      projectScores: dto.profileData.projectScores ?? {},
    };
    account.lastLoginAt = new Date();

    const approvedProjects = dto.profileData?.approvedProjects ?? [];
    account.customizationPoints =
      this.resolveCustomizationPoints(approvedProjects).total;
    
    const saved = await this.accountRepo.save(account);
    this.logger.log(`Updated login for: ${saved.login} (${saved.id})`);
    return saved;
  }

  private resolveCustomizationPoints(
    approvedProjects: Array<{ name: string; finalMark: number | null }> = [],
  ): CustomizationPointsData {
    const points = calculateCustomizationPoints(approvedProjects);
    if (typeof points === "number") {
      return { total: points, breakdown: {} };
    }
    return {
      total: points?.total ?? 0,
      breakdown: points?.breakdown ?? {},
    };
  }
}

// backend/services/users/src/users.service.ts
//
// ACCOUNTS SERVICE — Gestiona identidad y datos crudos de 42.
// NO contiene lógica RPG: eso pertenece al Player service.

import {
  Injectable,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UserAccountEntity } from "./entities/user-account.entity";
import { CreateAccountDto } from "./dto/create-account.dto";
import { UpdateAccountDto } from "./dto/update-account.dto";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { calculateCustomizationPoints } from "@game/logic";

/** Umbral para considerar a un usuario "online" (5 minutos). */
const ONLINE_THRESHOLD_MS = 5 * 60 * 1000;

@Injectable()
export class AccountsService {
  constructor(
    @InjectRepository(UserAccountEntity)
    private readonly accountRepo: Repository<UserAccountEntity>,
  ) {}

  // ══════════════════════════════════════════════════════════════════════════
  // FIND OR CREATE  —  Punto de entrada principal desde AuthService
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Busca una cuenta por ftId.
   * Si existe → actualiza profileData + lastLoginAt.
   * Si no existe → la crea.
   * Retorna { account, isNew } para que Auth sepa si debe crear un Character.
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
    Object.assign(account, dto);
    return this.accountRepo.save(account);
  }

  async remove(id: string): Promise<void> {
    const account = await this.findById(id);
    await this.accountRepo.remove(account);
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
  async getPublicProfile(id: string): Promise<Record<string, any>> {
    const account = await this.findById(id);
    return {
      id: account.id,
      login: account.login,
      displayName: account.profileData?.displayName ?? account.login,
      avatar: account.customAvatar ?? account.imageUrl,
      imageUrl: account.imageUrl,
      customAvatar: account.customAvatar,
      statusMessage: account.statusMessage,
      online: this.isOnline(account),
      lastSeenAt: account.lastSeenAt,
      profileData: account.profileData,
      customizationPoints: account.customizationPoints,
      createdAt: account.createdAt,
    };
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
  // HELPERS PRIVADOS
  // ══════════════════════════════════════════════════════════════════════════

  private async createAccount(
    dto: CreateAccountDto,
  ): Promise<UserAccountEntity> {
    try {
      const account = this.accountRepo.create({
        ftId: dto.ftId,
        login: dto.login,
        email: dto.email,
        imageUrl: dto.imageUrl ?? null,
        profileData: dto.profileData,
        lastLoginAt: new Date(),
      });

      const saved = await this.accountRepo.save(account);
      console.log(`[accounts] Created account: ${saved.login} (${saved.id})`);
      return saved;
    } catch (error: any) {
      if (error.code === "23505") {
        throw new ConflictException(
          `Account with ftId ${dto.ftId} or login ${dto.login} already exists`,
        );
      }
      console.error("[accounts] Failed to create account:", error);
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
    account.customizationPoints = calculateCustomizationPoints(approvedProjects);
    
    const saved = await this.accountRepo.save(account);
    console.log(`[accounts] Updated login for: ${saved.login} (${saved.id})`);
    return saved;
  }
}

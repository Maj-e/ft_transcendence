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
import { calculateCustomizationPoints } from "@game/logic";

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

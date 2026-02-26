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
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import * as bcrypt from "bcrypt";
import { UserAccountEntity } from "./entities/user-account.entity";
import { CreateAccountDto } from "./dto/create-account.dto";
import { UpdateAccountDto } from "./dto/update-account.dto";
import { CompleteRegistrationDto } from "./dto/complete-registration.dto";
import { LoginLocalDto } from "./dto/login-local.dto";
import { calculateCustomizationPoints } from "@game/logic";

const BCRYPT_SALT_ROUNDS = 12;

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

    const saved = await this.accountRepo.save(account);
    console.log(`[accounts] Registration completed for: ${saved.login} (${saved.id})`);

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
   * Retorna la cuenta si las credenciales son válidas.
   */
  async validateLocalLogin(
    dto: LoginLocalDto,
  ): Promise<UserAccountEntity> {
    // Buscar por email incluyendo el campo password
    const account = await this.accountRepo
      .createQueryBuilder("account")
      .addSelect("account.password")
      .where("account.email = :email", { email: dto.email })
      .getOne();

    if (!account) {
      // Mensaje genérico para no revelar existencia de cuentas
      throw new UnauthorizedException("Invalid email or password");
    }

    if (!account.registrationComplete || !account.password) {
      throw new ForbiddenException(
        "Registration is incomplete. Please complete your registration by setting a password after authenticating with 42.",
      );
    }

    const isPasswordValid = await bcrypt.compare(dto.password, account.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    // Actualizar lastLoginAt
    account.lastLoginAt = new Date();
    await this.accountRepo.save(account);

    // Retornar sin password en el objeto
    const { password: _, ...safeAccount } = account as any;
    console.log(`[accounts] Local login successful: ${account.login} (${account.id})`);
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

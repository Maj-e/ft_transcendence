// backend/services/users/src/users.service.ts

import {
  Injectable,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UserEntity, UserRoleEnum } from "./entities/user.entity";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
  ) {}

  // ══════════════════════════════════════════════════════════════════════════
  // FIND OR CREATE  —  Punto de entrada principal desde AuthService
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Busca un usuario por su ftId (ID de 42).
   * Si existe, actualiza su lastLoginAt y los datos de 42.
   * Si no existe, lo crea con los datos proporcionados.
   */
  async findOrCreate(dto: CreateUserDto): Promise<UserEntity> {
    const existing = await this.userRepo.findOne({
      where: { ftId: dto.ftId },
    });

    if (existing) {
      return this.updateOnLogin(existing, dto);
    }

    return this.createUser(dto);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // CRUD
  // ══════════════════════════════════════════════════════════════════════════

  async findAll(): Promise<UserEntity[]> {
    return this.userRepo.find({ order: { createdAt: "DESC" } });
  }

  async findById(id: string): Promise<UserEntity> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return user;
  }

  async findByFtId(ftId: number): Promise<UserEntity | null> {
    return this.userRepo.findOne({ where: { ftId } });
  }

  async findByLogin(login: string): Promise<UserEntity | null> {
    return this.userRepo.findOne({ where: { login } });
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserEntity> {
    const user = await this.findById(id);
    Object.assign(user, dto);
    return this.userRepo.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findById(id);
    await this.userRepo.remove(user);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // HELPERS PRIVADOS
  // ══════════════════════════════════════════════════════════════════════════

  private async createUser(dto: CreateUserDto): Promise<UserEntity> {
    try {
      const user = this.userRepo.create({
        ftId: dto.ftId,
        login: dto.login,
        email: dto.email,
        displayName: dto.displayName,
        imageUrl: dto.imageUrl ?? null,
        role: (dto.role as UserRoleEnum) ?? UserRoleEnum.PLAYER,
        rpgStats: dto.rpgStats,
        ftData: dto.ftData,
        lastLoginAt: new Date(),
      });

      const saved = await this.userRepo.save(user);
      console.log(`[users] Created user: ${saved.login} (${saved.id})`);
      return saved;
    } catch (error: any) {
      // Unique constraint violation (ftId o login duplicados)
      if (error.code === "23505") {
        throw new ConflictException(
          `User with ftId ${dto.ftId} or login ${dto.login} already exists`,
        );
      }
      console.error("[users] Failed to create user:", error);
      throw new InternalServerErrorException("Failed to create user");
    }
  }

  /**
   * Actualiza los datos de 42 y el lastLoginAt en cada login.
   * NO sobreescribe rpgStats (esos se modifican durante el juego).
   */
  private async updateOnLogin(
    user: UserEntity,
    dto: CreateUserDto,
  ): Promise<UserEntity> {
    user.email = dto.email;
    user.displayName = dto.displayName;
    user.imageUrl = dto.imageUrl ?? user.imageUrl;
    user.ftData = dto.ftData;
    user.lastLoginAt = new Date();

    // Si el usuario era staff y dejó de serlo (o viceversa)
    if (dto.ftData.isStaff && user.role !== UserRoleEnum.ADMIN) {
      user.role = UserRoleEnum.ADMIN;
    }

    const saved = await this.userRepo.save(user);
    console.log(`[users] Updated login for: ${saved.login} (${saved.id})`);
    return saved;
  }
}

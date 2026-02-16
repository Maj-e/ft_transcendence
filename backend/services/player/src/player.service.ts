// backend/services/player/src/player.service.ts
//
// PLAYER SERVICE — Gestiona Characters (stats, inventario, progresión RPG).

import {
  Injectable,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
  CharacterEntity,
  ClassName,
  CLASS_DEFAULTS,
} from "./entities/character.entity";
import { CreateCharacterDto } from "./dto/create-character.dto";
import { UpdateCharacterDto } from "./dto/update-character.dto";

@Injectable()
export class PlayerService {
  constructor(
    @InjectRepository(CharacterEntity)
    private readonly charRepo: Repository<CharacterEntity>,
  ) {}

  // ══════════════════════════════════════════════════════════════════════════
  // CREATE CHARACTER — Llamado por Auth tras el primer login
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Crea un Character para un userId dado.
   * Los stats se inicializan según la clase elegida (default: fighter).
   * Si ya existe un character para ese userId, retorna un 409.
   */
  async createCharacter(dto: CreateCharacterDto): Promise<CharacterEntity> {
    // Verificar que no exista ya un character para este userId
    const existing = await this.charRepo.findOne({
      where: { userId: dto.userId },
    });

    if (existing) {
      throw new ConflictException(
        `Character already exists for userId ${dto.userId}`,
      );
    }

    const className = dto.className ?? ClassName.FIGHTER;
    const defaults = CLASS_DEFAULTS[className];

    // maxHP = 15 + (con * 2)  — fórmula del BaseClass.js
    const maxHP = 15 + defaults.con * 2;

    try {
      const character = this.charRepo.create({
        userId: dto.userId,
        name: dto.name,
        className,

        // Stats base
        str: defaults.str,
        dex: defaults.dex,
        int: defaults.int,
        con: defaults.con,

        // Skills
        melee: defaults.melee,
        ranged: defaults.ranged,
        magic: defaults.magic,

        // Stats derivados
        maxHP,
        currentHP: maxHP,
        magicPoints: 10,

        // Progresión — vacía al inicio
        talents: [],
        inventory: [],
        spells: [],
      });

      const saved = await this.charRepo.save(character);
      console.log(
        `[player] Created character: ${saved.name} (${saved.className}) for user ${saved.userId}`,
      );
      return saved;
    } catch (error: any) {
      if (error.code === "23505") {
        throw new ConflictException(
          `Character already exists for userId ${dto.userId}`,
        );
      }
      console.error("[player] Failed to create character:", error);
      throw new InternalServerErrorException("Failed to create character");
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // CRUD
  // ══════════════════════════════════════════════════════════════════════════

  async findAll(): Promise<CharacterEntity[]> {
    return this.charRepo.find({ order: { createdAt: "DESC" } });
  }

  async findById(id: string): Promise<CharacterEntity> {
    const character = await this.charRepo.findOne({ where: { id } });
    if (!character) {
      throw new NotFoundException(`Character ${id} not found`);
    }
    return character;
  }

  async findByUserId(userId: string): Promise<CharacterEntity | null> {
    return this.charRepo.findOne({ where: { userId } });
  }

  async update(id: string, dto: UpdateCharacterDto): Promise<CharacterEntity> {
    const character = await this.findById(id);
    Object.assign(character, dto);

    // Recalcular maxHP si con cambió
    if (dto.con !== undefined) {
      character.maxHP = 15 + character.con * 2;
    }

    return this.charRepo.save(character);
  }

  async remove(id: string): Promise<void> {
    const character = await this.findById(id);
    await this.charRepo.remove(character);
  }
}

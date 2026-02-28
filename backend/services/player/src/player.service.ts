// backend/services/player/src/player.service.ts
//
// PLAYER SERVICE — Gestiona Characters (stats, inventario, progresión RPG).

import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  Logger,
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
  private readonly logger = new Logger(PlayerService.name);

  constructor(
    @InjectRepository(CharacterEntity)
    private readonly charRepo: Repository<CharacterEntity>,
  ) {}

  // ══════════════════════════════════════════════════════════════════════════
  // CREATE CHARACTER
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Crea un Character para un userId dado.
   * Los stats se inicializan según la clase elegida (default: fighter).
   * Un usuario puede tener múltiples characters sin restricciones de clase.
   */
  async createCharacter(dto: CreateCharacterDto): Promise<CharacterEntity> {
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
      this.logger.log(
        `Created character: ${saved.name} (${saved.className}) for user ${saved.userId}`,
      );
      return saved;
    } catch (error: any) {
      this.logger.error("Failed to create character:", error.stack);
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

  async findByUserId(userId: string): Promise<CharacterEntity[]> {
    return this.charRepo.find({
      where: { userId },
      order: { createdAt: "ASC" },
    });
  }

  async findByUserIdAndClass(
    userId: string,
    className: ClassName,
  ): Promise<CharacterEntity[]> {
    return this.charRepo.find({
      where: { userId, className },
      order: { createdAt: "ASC" },
    });
  }

  async update(id: string, dto: UpdateCharacterDto): Promise<CharacterEntity> {
    const character = await this.findById(id);

    // Excluir maxHP del dto — es un stat derivado, se recalcula desde con
    const { maxHP: _ignored, ...safeDto } = dto as any;
    Object.assign(character, safeDto);

    // Recalcular maxHP si con cambió
    if (dto.con !== undefined) {
      character.maxHP = 15 + character.con * 2;
    }

    // Invariante: currentHP no puede exceder maxHP
    if (character.currentHP > character.maxHP) {
      character.currentHP = character.maxHP;
    }

    return this.charRepo.save(character);
  }

  async remove(id: string): Promise<void> {
    const character = await this.findById(id);
    await this.charRepo.remove(character);
  }

  /**
   * Elimina TODOS los characters de un usuario.
   * Llamado en cascada cuando se elimina una cuenta de usuario.
   * Retorna el número de registros eliminados.
   */
  async removeByUserId(userId: string): Promise<number> {
    const result = await this.charRepo.delete({ userId });
    const count = result.affected ?? 0;
    this.logger.log(`Cascade delete: removed ${count} characters for user ${userId}`);
    return count;
  }
}

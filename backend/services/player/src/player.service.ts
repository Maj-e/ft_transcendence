// backend/services/player/src/player.service.ts
//
// PLAYER SERVICE — Gestiona Characters (stats, inventario, progresión RPG).

import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  Logger,
  BadRequestException,
  ConflictException,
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
import { CatalogService } from "./catalog/catalog.service";
import {
  CatalogElement,
  CatalogType,
  CharacterProgressionSnapshot,
} from "./catalog/catalog.types";
import { UnlockElementDto } from "./dto/progression/unlock-element.dto";
import { EquipElementDto } from "./dto/progression/equip-element.dto";
import { UnequipElementDto } from "./dto/progression/unequip-element.dto";

@Injectable()
export class PlayerService {
  private readonly logger = new Logger(PlayerService.name);
  private static readonly EQUIP_LIMITS: Record<CatalogType, number> = {
    [CatalogType.TALENT]: 8,
    [CatalogType.SPELL]: 8,
    [CatalogType.WEAPON]: 2,
    [CatalogType.ITEM]: 4,
  };

  constructor(
    @InjectRepository(CharacterEntity)
    private readonly charRepo: Repository<CharacterEntity>,
    private readonly catalog: CatalogService,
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
        level: 1,
        experience: 0,
        maxCustomizationPoints: 20,
        currentCustomizationPoints: 20,
        talents: [],
        inventory: [],
        spells: [],
        equippedTalents: [],
        equippedSpells: [],
        equippedWeapons: [],
        equippedItems: [],
        equippedPotion: null,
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

  // ══════════════════════════════════════════════════════════════════════════
  // Catalog + progression API
  // ══════════════════════════════════════════════════════════════════════════

  listCatalog(type?: CatalogType, className?: ClassName): CatalogElement[] {
    return this.catalog.list({ type, className });
  }

  getCatalogElement(type: CatalogType, id: string): CatalogElement {
    return this.catalog.get(type, id);
  }

  async getProgressionSnapshot(id: string): Promise<CharacterProgressionSnapshot> {
    const character = await this.findById(id);
    return this.toProgressionSnapshot(character);
  }

  async unlockElement(id: string, dto: UnlockElementDto): Promise<CharacterProgressionSnapshot> {
    const character = await this.findById(id);
    const element = this.catalog.get(dto.type, dto.elementId);

    if (!this.catalog.validateCompatibility(element, character.className)) {
      throw new BadRequestException(
        `Element ${dto.elementId} is not compatible with class ${character.className}`,
      );
    }

    if (this.isOwned(character, dto.type, dto.elementId)) {
      throw new ConflictException(`Element ${dto.elementId} is already owned`);
    }

    if (character.currentCustomizationPoints < element.cost) {
      throw new ConflictException(
        `Not enough customization points (${character.currentCustomizationPoints}/${element.cost})`,
      );
    }

    character.currentCustomizationPoints -= element.cost;
    this.addOwnedElement(character, dto.type, dto.elementId);

    const saved = await this.charRepo.save(character);
    return this.toProgressionSnapshot(saved);
  }

  async equipElement(id: string, dto: EquipElementDto): Promise<CharacterProgressionSnapshot> {
    const character = await this.findById(id);
    const element = this.catalog.get(dto.type, dto.elementId);

    if (!this.catalog.validateCompatibility(element, character.className)) {
      throw new BadRequestException(
        `Element ${dto.elementId} is not compatible with class ${character.className}`,
      );
    }

    if (!this.isOwned(character, dto.type, dto.elementId)) {
      throw new BadRequestException(`Cannot equip non-owned element ${dto.elementId}`);
    }

    this.applyEquip(character, dto.type, dto.elementId, dto.slot, element);

    const saved = await this.charRepo.save(character);
    return this.toProgressionSnapshot(saved);
  }

  async unequipElement(id: string, dto: UnequipElementDto): Promise<CharacterProgressionSnapshot> {
    const character = await this.findById(id);
    this.applyUnequip(character, dto.type, dto.elementId, dto.slot);
    const saved = await this.charRepo.save(character);
    return this.toProgressionSnapshot(saved);
  }

  private isOwned(character: CharacterEntity, type: CatalogType, elementId: string): boolean {
    switch (type) {
      case CatalogType.TALENT:
        return character.talents.includes(elementId);
      case CatalogType.SPELL:
        return character.spells.includes(elementId);
      case CatalogType.WEAPON:
      case CatalogType.ITEM:
        return character.inventory.includes(elementId);
      default:
        return false;
    }
  }

  private addOwnedElement(character: CharacterEntity, type: CatalogType, elementId: string): void {
    switch (type) {
      case CatalogType.TALENT:
        character.talents = this.pushUnique(character.talents, elementId);
        return;
      case CatalogType.SPELL:
        character.spells = this.pushUnique(character.spells, elementId);
        return;
      case CatalogType.WEAPON:
      case CatalogType.ITEM:
        character.inventory = this.pushUnique(character.inventory, elementId);
        return;
      default:
        return;
    }
  }

  private applyEquip(
    character: CharacterEntity,
    type: CatalogType,
    elementId: string,
    slot: number | undefined,
    element: CatalogElement,
  ): void {
    if (type === CatalogType.ITEM && String(element.raw.category ?? "") === "potion") {
      character.equippedPotion = elementId;
      return;
    }

    const limit = PlayerService.EQUIP_LIMITS[type];
    if (slot !== undefined && slot >= limit) {
      throw new BadRequestException(`Invalid slot ${slot} for ${type} (max ${limit - 1})`);
    }

    if (type === CatalogType.TALENT) {
      character.equippedTalents = this.assignSlot(character.equippedTalents, elementId, slot, limit);
      return;
    }
    if (type === CatalogType.SPELL) {
      character.equippedSpells = this.assignSlot(character.equippedSpells, elementId, slot, limit);
      return;
    }
    if (type === CatalogType.WEAPON) {
      character.equippedWeapons = this.assignSlot(character.equippedWeapons, elementId, slot, limit);
      return;
    }
    if (type === CatalogType.ITEM) {
      character.equippedItems = this.assignSlot(character.equippedItems, elementId, slot, limit);
    }
  }

  private applyUnequip(
    character: CharacterEntity,
    type: CatalogType,
    elementId?: string,
    slot?: number,
  ): void {
    if (type === CatalogType.TALENT) {
      character.equippedTalents = this.removeEquipped(character.equippedTalents, elementId, slot);
      return;
    }
    if (type === CatalogType.SPELL) {
      character.equippedSpells = this.removeEquipped(character.equippedSpells, elementId, slot);
      return;
    }
    if (type === CatalogType.WEAPON) {
      character.equippedWeapons = this.removeEquipped(character.equippedWeapons, elementId, slot);
      return;
    }
    if (type === CatalogType.ITEM) {
      if (elementId && character.equippedPotion === elementId) {
        character.equippedPotion = null;
      }
      character.equippedItems = this.removeEquipped(character.equippedItems, elementId, slot);
    }
  }

  private assignSlot(current: string[], elementId: string, slot: number | undefined, limit: number): string[] {
    const deduped = current.filter((item) => item !== elementId);
    if (slot !== undefined) {
      const next = [...deduped];
      next[slot] = elementId;
      return next.filter(Boolean).slice(0, limit);
    }
    const next = [...deduped, elementId];
    return next.slice(0, limit);
  }

  private removeEquipped(current: string[], elementId?: string, slot?: number): string[] {
    if (slot !== undefined) {
      const next = [...current];
      next.splice(slot, 1);
      return next;
    }
    if (elementId) {
      return current.filter((item) => item !== elementId);
    }
    return [];
  }

  private pushUnique(current: string[], elementId: string): string[] {
    if (current.includes(elementId)) return current;
    return [...current, elementId];
  }

  private toProgressionSnapshot(character: CharacterEntity): CharacterProgressionSnapshot {
    return {
      characterId: character.id,
      className: character.className,
      level: character.level,
      experience: character.experience,
      customizationPoints: {
        current: character.currentCustomizationPoints,
        max: character.maxCustomizationPoints,
      },
      owned: {
        talents: character.talents ?? [],
        spells: character.spells ?? [],
        inventory: character.inventory ?? [],
      },
      equipped: {
        talents: character.equippedTalents ?? [],
        spells: character.equippedSpells ?? [],
        weapons: character.equippedWeapons ?? [],
        items: character.equippedItems ?? [],
        potion: character.equippedPotion ?? null,
      },
    };
  }
}

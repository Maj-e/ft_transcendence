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
  CharacterStatBreakdown,
  CharacterSingleStatBreakdown,
  CharacterNameResponse,
  CharacterClassBaseStats,
} from "./catalog/catalog.types";
import { UnlockElementDto } from "./dto/progression/unlock-element.dto";
import { EquipElementDto } from "./dto/progression/equip-element.dto";
import { UnequipElementDto } from "./dto/progression/unequip-element.dto";

@Injectable()
export class PlayerService {
  private readonly logger = new Logger(PlayerService.name);
  private static readonly CLASS_EQUIP_LIMITS: Record<
    ClassName,
    { talent: number; spell: number; weapon: number; item: number; potion: number }
  > = {
    [ClassName.FIGHTER]: { talent: 4, spell: 0, weapon: 3, item: 5, potion: 0 },
    [ClassName.RANGER]: { talent: 5, spell: 0, weapon: 2, item: 4, potion: 1 },
    [ClassName.BARBARIAN]: { talent: 6, spell: 0, weapon: 1, item: 4, potion: 1 },
    [ClassName.ROGUE]: { talent: 5, spell: 0, weapon: 2, item: 4, potion: 1 },
    [ClassName.MAGE]: { talent: 0, spell: 6, weapon: 1, item: 4, potion: 1 },
  };

  constructor(
    @InjectRepository(CharacterEntity)
    private readonly charRepo: Repository<CharacterEntity>,
    private readonly catalog: CatalogService,
  ) {}

  // ══════════════════════════════════════════════════════════════════════════
  // CREATE CHARACTER
  // ══════════════════════════════════════════════════════════════════════════

  private readonly accountsServiceUrl =
    process.env.ACCOUNTS_SERVICE_URL ?? 'http://users:3000';
  private readonly serviceSecret =
    process.env.INTERNAL_SERVICE_SECRET ?? '';

  /**
   * Fetches the user's customizationPoints from the accounts/users service.
   * Returns null if the call fails or the service is unreachable.
   */
  private async fetchUserCustomizationPoints(userId: string): Promise<number | null> {
    try {
      const headers: Record<string, string> = {};
      if (this.serviceSecret) headers['x-service-secret'] = this.serviceSecret;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(`${this.accountsServiceUrl}/${userId}`, {
        headers,
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) return null;
      const account = await res.json();
      const points = account?.customizationPoints;
      return typeof points === 'number' ? points : null;
    } catch {
      return null;
    }
  }

  /**
   * Los stats se inicializan según la clase elegida (default: fighter).
   * Un usuario puede tener múltiples characters sin restricciones de clase.
   */
  async createCharacter(dto: CreateCharacterDto): Promise<CharacterEntity> {
    const className = dto.className ?? ClassName.FIGHTER;
    const defaults = CLASS_DEFAULTS[className];

    // maxHP = 15 + (con * 2)  — fórmula del BaseClass.js
    const maxHP = 15 + defaults.con * 2;
    
    const existingCharacters = await this.findByUserId(dto.userId);
    const inheritedMaxCustomizationPoints = existingCharacters?.[0]?.maxCustomizationPoints;

    // Priority: explicit DTO value > inherited from existing character > fetched from user profile > 20
    let resolvedMaxCustomizationPoints: number;
    if (dto.maxCustomizationPoints != null) {
      resolvedMaxCustomizationPoints = dto.maxCustomizationPoints;
    } else if (inheritedMaxCustomizationPoints != null) {
      resolvedMaxCustomizationPoints = inheritedMaxCustomizationPoints;
    } else {
      const fromProfile = await this.fetchUserCustomizationPoints(dto.userId);
      resolvedMaxCustomizationPoints = fromProfile ?? 20;
    }
    
    const safeMaxCustomizationPoints = Math.max(
      0,
      Math.floor(resolvedMaxCustomizationPoints),
    );

    let magicPoints: number;
    let talentPoints: number;
    let movement: number;
    if (className === "mage") {
      magicPoints = 10;
      talentPoints = 0;
    } else {
      magicPoints = 0;
      talentPoints = 10;
    }
    movement = 6 + defaults.dex - 5;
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
        magicPoints,
        talentPoints,
        movement,

        // Progresión — vacía al inicio
        maxCustomizationPoints: safeMaxCustomizationPoints,
        currentCustomizationPoints: safeMaxCustomizationPoints,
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

  async syncCustomizationPointsForUser(
    userId: string,
    maxCustomizationPoints: number,
  ): Promise<{ userId: string; updated: number; maxCustomizationPoints: number }> {
    const safeMax = Math.max(0, Math.floor(maxCustomizationPoints));
    const characters = await this.findByUserId(userId);

    if (!characters.length) {
      return { userId, updated: 0, maxCustomizationPoints: safeMax };
    }

    const updatedCharacters = characters.map((character) => {
      const spentPoints = Math.max(
        0,
        character.maxCustomizationPoints - character.currentCustomizationPoints,
      );

      character.maxCustomizationPoints = safeMax;
      character.currentCustomizationPoints = Math.max(0, safeMax - spentPoints);
      return character;
    });

    await this.charRepo.save(updatedCharacters);

    this.logger.log(
      `Synced customization points for user ${userId}: ${updatedCharacters.length} characters -> max ${safeMax}`,
    );

    return {
      userId,
      updated: updatedCharacters.length,
      maxCustomizationPoints: safeMax,
    };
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

  reloadCatalog(): void {
    this.catalog.reloadCatalog();
  }

  getClassBaseStats(): CharacterClassBaseStats[] {
    return Object.values(ClassName).map((className) => {
      const defaults = CLASS_DEFAULTS[className];
      const maxHP = 15 + defaults.con * 2;
      return {
        className,
        stats: {
          str: defaults.str,
          dex: defaults.dex,
          int: defaults.int,
          con: defaults.con,
          melee: defaults.melee,
          ranged: defaults.ranged,
          magic: defaults.magic,
        },
        maxHP,
        magicPoints: 10,
        talentPoints: 5,
      };
    });
  }

  async getProgressionSnapshot(id: string): Promise<CharacterProgressionSnapshot> {
    const character = await this.findById(id);
    return this.toProgressionSnapshot(character);
  }

  async getCharacterStatBreakdown(id: string): Promise<CharacterStatBreakdown> {
    const character = await this.findById(id);
    const computed = this.computeStatContext(character);
    const trackedStats = ["str", "dex", "int", "con", "melee", "ranged", "magic", "maxHP"];
    const stats = Object.fromEntries(
      trackedStats.map((key) => [
        key,
        {
          base: computed.base[key] ?? 0,
          mods: computed.mods[key] ?? 0,
          total: (computed.base[key] ?? 0) + (computed.mods[key] ?? 0),
        },
      ]),
    );
    const flat = Object.fromEntries(
      trackedStats.flatMap((key) => [
        [`${key}_base`, computed.base[key] ?? 0],
        [`${key}_mods`, computed.mods[key] ?? 0],
        [`${key}_total`, (computed.base[key] ?? 0) + (computed.mods[key] ?? 0)],
      ]),
    );

    return {
      characterId: character.id,
      className: character.className,
      stats,
      flat,
      sources: {
        passiveTalents: computed.passiveTalentIds,
        equipped: computed.equippedIds,
      },
    };
  }

  async getCharacterSingleStatBreakdown(
    id: string,
    requestedStat: string,
  ): Promise<CharacterSingleStatBreakdown> {
    const character = await this.findById(id);
    const computed = this.computeStatContext(character);
    const stat = this.normalizeRequestedStat(requestedStat);
    const base = computed.base[stat] ?? 0;
    const mods = computed.mods[stat] ?? 0;
    const total = base + mods;

    return {
      characterId: character.id,
      className: character.className,
      stat,
      base,
      mods,
      total,
      flat: {
        [`${stat}_base`]: base,
        [`${stat}_mods`]: mods,
        [`${stat}_total`]: total,
      },
      sources: {
        passiveTalents: computed.passiveTalentIds,
        equipped: computed.equippedIds,
      },
    };
  }

  async getCharacterName(id: string): Promise<CharacterNameResponse> {
    const character = await this.findById(id);

    return { characterName: character.name };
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

    // Limit: maximum 2 weapons in inventory
    if (dto.type === CatalogType.WEAPON) {
      const weaponIds = this.catalog.list({ type: CatalogType.WEAPON }).map((w) => w.id);
      const ownedWeapons = character.inventory.filter((invId) => weaponIds.includes(invId)).length;
      if (ownedWeapons >= 2) {
        throw new ConflictException('Cannot own more than 2 weapons');
      }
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
    const element = this.catalog.get(dto.type, dto.elementId);

    // Remove from equipped slots
    this.applyUnequip(character, dto.type, dto.elementId, dto.slot);

    // Remove from owned list (sell: must re-purchase to use again)
    if (dto.type === CatalogType.TALENT) {
      character.talents = character.talents.filter(t => t !== dto.elementId);
    } else if (dto.type === CatalogType.SPELL) {
      character.spells = character.spells.filter(s => s !== dto.elementId);
    } else {
      character.inventory = character.inventory.filter(i => i !== dto.elementId);
    }

    // Refund cost
    character.currentCustomizationPoints = Math.min(
      character.maxCustomizationPoints,
      character.currentCustomizationPoints + element.cost,
    );

    const saved = await this.charRepo.save(character);
    return this.toProgressionSnapshot(saved);
  }

  async sellElement(id: string, dto: UnequipElementDto): Promise<CharacterProgressionSnapshot> {
    const character = await this.findById(id);
    const element = this.catalog.get(dto.type, dto.elementId!);

    // Remove from equipped slots
    this.applyUnequip(character, dto.type, dto.elementId, dto.slot);

    // Remove from owned list
    if (dto.type === CatalogType.TALENT) {
      character.talents = character.talents.filter(t => t !== dto.elementId);
    } else if (dto.type === CatalogType.SPELL) {
      character.spells = character.spells.filter(s => s !== dto.elementId);
    } else {
      character.inventory = character.inventory.filter(i => i !== dto.elementId);
    }

    // Refund cost
    character.currentCustomizationPoints = Math.min(
      character.maxCustomizationPoints,
      character.currentCustomizationPoints + element.cost,
    );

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
    if (type === CatalogType.TALENT) {
      const talentType = String(element.raw.type ?? "").toLowerCase();
      if (talentType === "passive") {
        throw new BadRequestException(
          `Passive talent ${elementId} is always active and cannot be equipped`,
        );
      }
    }

    if (type === CatalogType.ITEM && String(element.raw.category ?? "") === "potion") {
      const potionLimit = this.getEquipLimit(character.className, "potion");
      if (potionLimit <= 0) {
        throw new BadRequestException(
          `Class ${character.className} cannot equip potions`,
        );
      }
      character.equippedPotion = elementId;
      return;
    }

    const limit = this.getEquipLimit(character.className, type);
    if (limit <= 0) {
      throw new BadRequestException(
        `Class ${character.className} cannot equip ${type}s`,
      );
    }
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

  private readEffectMap(value: unknown): Record<string, number> {
    if (!value || typeof value !== "object") return {};
    const result: Record<string, number> = {};
    for (const [rawKey, rawValue] of Object.entries(value as Record<string, unknown>)) {
      if (typeof rawValue !== "number" || Number.isNaN(rawValue)) continue;
      const key = this.normalizeStatKey(rawKey);
      if (!key) continue;
      result[key] = (result[key] ?? 0) + rawValue;
    }
    return result;
  }

  private accumulateEffects(mods: Record<string, number>, effects: Record<string, number>): void {
    for (const [key, value] of Object.entries(effects)) {
      mods[key] = (mods[key] ?? 0) + value;
    }
  }

  private normalizeStatKey(key: string): string | null {
    const map: Record<string, string> = {
      str: "str",
      strength: "str",
      dex: "dex",
      dexterity: "dex",
      int: "int",
      intelligence: "int",
      con: "con",
      constitution: "con",
      melee: "melee",
      ranged: "ranged",
      magic: "magic",
      hp: "hp",
      maxhp: "hp",
      max_hp: "hp",
    };

    return map[key.toLowerCase()] ?? null;
  }

  private normalizeRequestedStat(stat: string): string {
    const normalized = stat.trim().toLowerCase();
    const map: Record<string, string> = {
      str: "str",
      dex: "dex",
      int: "int",
      con: "con",
      melee: "melee",
      ranged: "ranged",
      magic: "magic",
      maxhp: "maxHP",
      max_hp: "maxHP",
      hp: "maxHP",
    };
    const value = map[normalized];
    if (!value) {
      throw new BadRequestException(
        `Unsupported stat "${stat}". Use one of: str,dex,int,con,melee,ranged,magic,maxHP`,
      );
    }
    return value;
  }

  private getEquipLimit(
    className: ClassName,
    type: CatalogType | "potion",
  ): number {
    const limits =
      PlayerService.CLASS_EQUIP_LIMITS[className] ??
      PlayerService.CLASS_EQUIP_LIMITS[ClassName.FIGHTER];
    if (type === CatalogType.TALENT) return limits.talent;
    if (type === CatalogType.SPELL) return limits.spell;
    if (type === CatalogType.WEAPON) return limits.weapon;
    if (type === CatalogType.ITEM) return limits.item;
    return limits.potion;
  }

  private tryGetCatalogElement(type: CatalogType, id: string): CatalogElement | null {
    try {
      return this.catalog.get(type, id);
    } catch {
      return null;
    }
  }

  private computeStatContext(character: CharacterEntity): {
    base: Record<string, number>;
    mods: Record<string, number>;
    passiveTalentIds: string[];
    equippedIds: string[];
  } {
    const trackedCore = ["str", "dex", "int", "con", "melee", "ranged", "magic"];
    const baseCore: Record<string, number> = {
      str: character.str,
      dex: character.dex,
      int: character.int,
      con: character.con,
      melee: character.melee,
      ranged: character.ranged,
      magic: character.magic,
    };
    const modsCore: Record<string, number> = Object.fromEntries(
      [...trackedCore, "hp"].map((s) => [s, 0]),
    ) as Record<string, number>;

    const passiveTalentIds: string[] = [];
    for (const talentId of character.talents ?? []) {
      const talent = this.tryGetCatalogElement(CatalogType.TALENT, talentId);
      if (!talent) continue;
      const rawType = String((talent.raw.type ?? "")).toLowerCase();
      if (rawType !== "passive") continue;
      passiveTalentIds.push(talentId);
      this.accumulateEffects(modsCore, this.readEffectMap(talent.raw.effects));
    }

    const equippedIds = [
      ...(character.equippedItems ?? []),
      ...(character.equippedWeapons ?? []),
      ...(character.equippedTalents ?? []),
      ...(character.equippedSpells ?? []),
      ...(character.equippedPotion ? [character.equippedPotion] : []),
    ];

    for (const itemId of character.equippedItems ?? []) {
      const item = this.tryGetCatalogElement(CatalogType.ITEM, itemId);
      if (!item) continue;
      this.accumulateEffects(modsCore, this.readEffectMap(item.raw.effect));
      this.accumulateEffects(modsCore, this.readEffectMap(item.raw.bonus));
    }
    for (const weaponId of character.equippedWeapons ?? []) {
      const weapon = this.tryGetCatalogElement(CatalogType.WEAPON, weaponId);
      if (!weapon) continue;
      this.accumulateEffects(modsCore, this.readEffectMap(weapon.raw.effect));
      this.accumulateEffects(modsCore, this.readEffectMap(weapon.raw.bonus));
    }

    const base = {
      ...baseCore,
      maxHP: 15 + (baseCore.con ?? 0) * 2,
    };
    const mods = {
      str: modsCore.str ?? 0,
      dex: modsCore.dex ?? 0,
      int: modsCore.int ?? 0,
      con: modsCore.con ?? 0,
      melee: modsCore.melee ?? 0,
      ranged: modsCore.ranged ?? 0,
      magic: modsCore.magic ?? 0,
      maxHP: (modsCore.con ?? 0) * 2 + (modsCore.hp ?? 0),
    };

    return { base, mods, passiveTalentIds, equippedIds };
  }

  private toProgressionSnapshot(character: CharacterEntity): CharacterProgressionSnapshot {
    return {
      characterId: character.id,
      className: character.className,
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

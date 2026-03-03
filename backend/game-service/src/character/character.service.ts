import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CharacterEntity } from './character.entity';
import { CoalitionInfo, normalizeCoalitionName, resolveCoalitionColor } from '../shared/coalitions';

import { 
  BaseClass, 
  Fighter, 
  Mage, 
  Rogue, 
  Ranger, 
  Barbarian,
  applyTalents
} from '@game/logic';


interface CreateCharacterInput {
  name: string;
  className: string;
  userId: string;
  initialTalents?: string[];
}

interface CharacterInstanceInput {
  name: string;
  className: string;
  initialTalents?: string[];
}

@Injectable()
export class CharacterService {
  private readonly logger = new Logger(CharacterService.name);
  private readonly accountsServiceUrl =
    process.env.ACCOUNTS_SERVICE_URL ?? 'http://users:3000';
  private readonly serviceSecret =
    process.env.INTERNAL_SERVICE_SECRET ?? '';

  constructor(
    @InjectRepository(CharacterEntity)
    private readonly characterRepo: Repository<CharacterEntity>,
  ) {}

  private async fetchUserCoalition(userId: string): Promise<CoalitionInfo | null> {
    const url = `${this.accountsServiceUrl}/${userId}`;
    const headers: Record<string, string> = {};
    if (this.serviceSecret) {
      headers['x-service-secret'] = this.serviceSecret;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(url, { headers, signal: controller.signal });
      clearTimeout(timeout);

      if (!response.ok) {
        this.logger.warn(
          `Accounts service responded ${response.status} for user ${userId}`,
        );
        return null;
      }

      const account = await response.json();
      const coalition = normalizeCoalitionName(account?.profileData?.coalition ?? null);
      const coalitionColor = resolveCoalitionColor(coalition);
      return { coalition, coalitionColor };
    } catch (error: any) {
      clearTimeout(timeout);
      this.logger.warn(
        `Unable to fetch coalition for user ${userId}: ${error?.message ?? error}`,
      );
      return null;
    }
  }

  async resolveUserCoalition(userId: string): Promise<CoalitionInfo | null> {
    return this.fetchUserCoalition(userId);
  }

  private async syncCoalitionForUser(userId: string): Promise<void> {
    const coalitionData = await this.fetchUserCoalition(userId);
    if (!coalitionData) return;

    const existing = await this.characterRepo.find({ where: { userId } });
    if (!existing.length) return;

    const needsUpdate = existing.some(
      (c) =>
        c.coalition !== coalitionData.coalition ||
        c.coalitionColor !== coalitionData.coalitionColor,
    );
    if (!needsUpdate) return;

    await this.characterRepo.update(
      { userId },
      {
        coalition: coalitionData.coalition,
        coalitionColor: coalitionData.coalitionColor,
      },
    );
  }

  createCharacterInstance(input: CharacterInstanceInput): BaseClass {
    let character: BaseClass;

    switch (input.className.toLowerCase()) {
      case 'fighter': character = new Fighter(input.name); break;
      case 'mage': character = new Mage(input.name); break;
      case 'rogue': character = new Rogue(input.name); break;
      case 'ranger': character = new Ranger(input.name); break;
      case 'barbarian': character = new Barbarian(input.name); break;
      default: throw new Error(`Unknown class ${input.className}`);
    }

    if (input.initialTalents) {
      character.talents.push(...input.initialTalents);
    }

    // Apply talent effects to character stats
    applyTalents(character);

    return character;
  }

  async saveCharacter(character: BaseClass, userId: string): Promise<CharacterEntity> {
    const entity = this.characterRepo.create({
      name: character.name,
      className: character.className,
      userId,
      coalition: character.coalition ?? null,
      coalitionColor: character.coalitionColor ?? null,
      str: character.str,
      dex: character.dex,
      int: character.int,
      con: character.con,
      melee: character.melee,
      ranged: character.ranged,
      magic: character.magic,
      maxHP: character.maxHP,
      currentHP: character.currentHP,
      magicPoints: character.currentMagicPoints ?? character.maxMagicPoints ?? 0,
      talents: character.talents,
      inventory: character.inventory,
      spells: character.spells,
      maxCustomizationPoints: character.maxCustomizationPoints,
		  currentCustomizationPoints: character.currentCustomizationPoints,
    });

    return this.characterRepo.save(entity);
  }

  async create(input: CreateCharacterInput): Promise<CharacterEntity> {
      const character = this.createCharacterInstance(input);
      const coalitionData = await this.fetchUserCoalition(input.userId);
      if (coalitionData) {
        character.coalition = coalitionData.coalition;
        character.coalitionColor = coalitionData.coalitionColor;
      }
      return this.saveCharacter(character, input.userId);
  }

  async findOne(id: string): Promise<CharacterEntity | null> {
    const character = await this.characterRepo.findOneBy({ id });
    if (!character) return null;
    await this.syncCoalitionForUser(character.userId);
    return this.characterRepo.findOneBy({ id });
  }

  async findByUserId(userId: string): Promise<CharacterEntity[]> {
    await this.syncCoalitionForUser(userId);
    return this.characterRepo.find({ where: { userId } });
  }

  async update (id: string, updates: Partial<CharacterEntity>): Promise<CharacterEntity> {
    await this.characterRepo.update(id, updates);
    const updated = await this.findOne(id);
    if (!updated) throw new Error('Character not found');
    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.characterRepo.delete(id);
  }

  async toBaseClass(characterId: string): Promise<BaseClass> {
    const entity = await this.findOne(characterId);
    if (!entity) throw new Error('Character not found');

    const character = this.createCharacterInstance({
      name: entity.name,
      className: entity.className,
      initialTalents: entity.talents,
    });
    character.str = entity.str;
    character.dex = entity.dex;
    character.con = entity.con;
    character.int = entity.int;
    character.melee = entity.melee;
    character.ranged = entity.ranged;
    character.magic = entity.magic;
    character.currentHP = entity.currentHP;
    // Restore current magic points (entity stores currentMagicPoints as magicPoints)
    if (entity.magicPoints != null) {
      character.currentMagicPoints = entity.magicPoints;
    }
    character.inventory = entity.inventory || [];
    character.spells = entity.spells || [];
    character.maxCustomizationPoints = entity.maxCustomizationPoints;
    character.currentCustomizationPoints = entity.currentCustomizationPoints;
    character.coalition = entity.coalition ?? null;
    character.coalitionColor = entity.coalitionColor ?? null;

    return character;
  }
}

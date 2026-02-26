import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CharacterEntity } from './character.entity';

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
  constructor(
    @InjectRepository(CharacterEntity)
    private readonly characterRepo: Repository<CharacterEntity>,
  ) {}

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
      str: character.str,
      dex: character.dex,
      int: character.int,
      con: character.con,
      melee: character.melee,
      ranged: character.ranged,
      magic: character.magic,
      maxHP: character.maxHP,
      currentHP: character.currentHP,
      magicPoints: character.magicPoints,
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
      return this.saveCharacter(character, input.userId);
  }

  async findOne(id: string): Promise<CharacterEntity | null> {
    return this.characterRepo.findOneBy({ id });
  }

  async findByUserId(userId: string): Promise<CharacterEntity[]> {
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
    character.currentHP = entity.currentHP;
    character.inventory = entity.inventory || [];
    character.spells = entity.spells || [];
    character.maxCustomizationPoints = entity.maxCustomizationPoints;
    character.currentCustomizationPoints = entity.currentCustomizationPoints;

    return character;
  }
}

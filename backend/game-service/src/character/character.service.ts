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


interface CharacterInput {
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

  createCharacterInstance(input: CharacterInput): BaseClass {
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

  async saveCharacter(character: BaseClass): Promise<CharacterEntity> {
    const entity = this.characterRepo.create({
      name: character.name,
      className: character.className,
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
    });

    return this.characterRepo.save(entity);
  }
}

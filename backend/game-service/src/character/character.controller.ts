import { Controller, Get, Post, Patch, Delete, Body, Param, Headers, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { CharacterService } from './character.service';
import { BaseClass } from '@game/logic';

interface CreateCharacterDto {
  name: string;
  className: string;
  initialTalents?: string[];
}


@Controller('characters')
export class CharacterController {
  constructor(private readonly characterService: CharacterService) {}

  // Extract UserId from header
  private extractUserId(headers: any): string {
    const userId = headers['x-user-id'] || headers['authorization']?.split(' ')[1];
    if (!userId) {
      throw new BadRequestException('User ID is required in headers');
    }
    return userId;
  }

  // Endpoint temporal para frontend: personaje de ejemplo
  @Get('example')
  getExampleCharacter() {
    return {
      id: 'example-id-123',
      userId: 'user-demo',
      _playerName: 'DemoHero',
      className: 'fighter',
      str: 6,
      dex: 5,
      int: 4,
      con: 6,
      melee: 2,
      ranged: 1,
      magic: 0,
      maxHP: 25,
      talentPoints: 2,
      magicPoints: 0,
      maxMagicPoints: 0,
      talents: ['power_strike', 'defense_stance'],
      spells: ['sp01', 'sp03'],
      buffs: [],
      cooldowns: {},
      inventory: ['we01', 'it02', 'it01'], // ids de armas y objetos
      equippedItems: ['it02'], // ids de objetos equipados (ej: armaduras)
      equippedTalents: ['power_strike', 'defense_stance'], // ids de talentos equipados
      equippedWeapons: ['we01'], // ids de armas equipadas
      equippedSpells: [], // ids de hechizos equipados
      equippedPotion: 'it01', // id de poción equipada
    };
  }

  @Post()
  async create(@Body() dto: CreateCharacterDto, @Headers() headers: any ){
    const userId = this.extractUserId(headers);
    return this.characterService.create({ ...dto, userId });
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Headers() headers: any ) {
    const userId = this.extractUserId(headers);
    const character = await this.characterService.findOne(id);
    if (!character) {
      throw new BadRequestException('Character not found');
    }

    // Validate that the character belongs to the user
    if (character.userId !== userId) {
      throw new ForbiddenException('Cannot access other users characters');
    }

    return character;
  }

  // For database requirements
  @Get('by-user/:userId')
  async findByUserId(@Param('userId') userId: string){
    const characters = await this.characterService.findByUserId(userId);
    return characters[0] ?? null;
  }

  @Get()
  async findByCurrentUser(@Headers() headers: any) {
    const userId = this.extractUserId(headers);
    return this.characterService.findByUserId(userId);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updates: any, @Headers() headers: any) {
    const userId = this.extractUserId(headers);
    const character = await this.characterService.findOne(id);
    
    if (!character) {
      throw new NotFoundException('Character not found');
    }

    if (character.userId !== userId) {
      throw new ForbiddenException('Cannot update other users characters');
    }

    return this.characterService.update(id, updates);
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Headers() headers: any) {
    const userId = this.extractUserId(headers);
    const character = await this.characterService.findOne(id);

    if (!character) {
      throw new NotFoundException('Character not found');
    }

    if (character.userId !== userId) {
      throw new ForbiddenException('Cannot delete other users characters');
    }

    await this.characterService.delete(id);
    return { success: true };
  }

  @Get(':id/base-class')
  async toBaseClass(@Param('id') id: string, @Headers() headers: any) {
    const userId = this.extractUserId(headers);
    const character = await this.characterService.findOne(id);

    if (!character) {
      throw new NotFoundException('Character not found');
    }

    if (character.userId !== userId) {
      throw new ForbiddenException('Cannot access other users characters');
    }

    const baseClass = await this.characterService.toBaseClass(id);
    {
      return {
        name: baseClass.name,
        className: baseClass.className,
        stats: { str: baseClass.str, dex: baseClass.dex, int: baseClass.int, con: baseClass.con },
        hp: { current: baseClass.currentHP, max: baseClass.maxHP },
        magicPoints: baseClass.magicPoints,
        talents: baseClass.talents,
      };
    }
  }

  @Patch(':id/customize')
  async customize(
    @Param('id') id: string,
    @Body() { elementId }: { elementId: string },
    @Headers() headers: any
  ) {
    const userId = this.extractUserId(headers);
    const character = await this.characterService.findOne(id);

    if (!character) throw new NotFoundException('Character not found');
    if (character.userId !== userId) throw new ForbiddenException('Cannot customize other users characters');

    const characterInstance = await this.characterService.toBaseClass(id);
    const result = characterInstance.buyCustomizationElement(elementId);

    if (!result.success) return result;

    await this.characterService.update(id, {
      talents: characterInstance.talents,
      spells: characterInstance.spells,
      inventory: characterInstance.inventory,
      currentCustomizationPoints: characterInstance.currentCustomizationPoints,
    });
    return result;
  }
}

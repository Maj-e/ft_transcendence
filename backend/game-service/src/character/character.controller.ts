import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { CharacterService } from './character.service';
import { BaseClass } from '@game/logic/srcs/systems/characterClasses/BaseClass';

interface CreateCharacterDto {
  name: string;
  className: string;
  userId: string;
  initialTalents?: string[];
}


@Controller('characters')
export class CharacterController {
  constructor(private readonly characterService: CharacterService) {}

  @Post()
  async create(@Body() dto: CreateCharacterDto ){
      return this.characterService.create(dto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const character = await this.characterService.findOne(id);
    if (!character) {
      return { error: 'Character not found' };
    }
    return character;
  }

  @Get('user/:userId')
  async findByUser(@Param('userId') userId: string) {
    return this.characterService.findByUserId(userId);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updates: any) {
    return this.characterService.update(id, updates);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    await this.characterService.delete(id);
    return { success: true };
  }

  @Get(':id/base-class')
  async toBaseClass(@Param('id') id: string) {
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
}

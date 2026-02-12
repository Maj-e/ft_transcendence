import { Controller, Post, Body } from '@nestjs/common';
import { CharacterService } from './character.service';
import { BaseClass } from '@game/logic/srcs/systems/characterClasses/BaseClass';

@Controller('characters')
export class CharacterController {
  constructor(private readonly characterService: CharacterService) {}

  @Post()
  async createCharacter(
    @Body() body: { name: string; className: string; initialTalents?: string[] },
  ): Promise<BaseClass> {
    const character = this.characterService.createCharacterInstance(body);
    return this.characterService.saveCharacter(character);
  }
}

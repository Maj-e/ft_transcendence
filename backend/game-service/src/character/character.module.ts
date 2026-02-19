import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CharacterService } from './character.service';
import { CharacterController } from './character.controller';
import { CharacterEntity } from './character.entity';

@Module({
    imports: [TypeOrmModule.forFeature([CharacterEntity])],
    controllers: [CharacterController],
    providers: [CharacterService],
    exports: [CharacterService],
})
export class CharacterModule {}

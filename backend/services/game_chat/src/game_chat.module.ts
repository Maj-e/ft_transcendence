import { Module } from '@nestjs/common';
import { GameChatController } from './game_chat.controller';
import { GameChatService } from './game_chat.service';

@Module({
  controllers: [GameChatController],
  providers: [GameChatService],
})
export class GameChatModule {}

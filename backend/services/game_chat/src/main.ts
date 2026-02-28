import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { GameChatModule } from './game_chat.module';

async function bootstrap() {
  const app = await NestFactory.create(GameChatModule);
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`💬 Game Chat service running on http://localhost:${port}`);
}
bootstrap();

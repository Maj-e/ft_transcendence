import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ChatModule } from './chat.module';

async function bootstrap() {
  const app = await NestFactory.create(ChatModule);
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`💬 Chat service running on http://localhost:${port}`);
}
bootstrap();

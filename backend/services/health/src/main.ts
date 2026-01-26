<<<<<<< HEAD
import { NestFactory } from '@nestjs/core';
import { HealthModule } from './health.module';
=======
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { HealthModule } from "./health.module";
>>>>>>> feature/gateway-service

async function bootstrap()
{
    const app = await NestFactory.create(HealthModule);
<<<<<<< HEAD
    await app.listen(3001);
=======
    await app.listen(3000);
>>>>>>> feature/gateway-service
}

bootstrap();
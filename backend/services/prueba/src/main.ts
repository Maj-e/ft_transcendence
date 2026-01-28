import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { PruebaModule } from "./prueba.module";

async function bootstrap() {
	const app = await NestFactory.create(PruebaModule);
	app.enableCors();
	await app.listen(3000);
}

void bootstrap();

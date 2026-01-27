import { Module } from "@nestjs/common";
import { PruebaController } from "./prueba.controller";
import { PruebaGateway } from "./prueba.gateway";

@Module({
	controllers: [PruebaController],
	providers: [PruebaGateway],
})
export class PruebaModule {}

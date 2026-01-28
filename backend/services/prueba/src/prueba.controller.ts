import { Controller, Get } from "@nestjs/common";

@Controller("prueba")
export class PruebaController {
	@Get("health")
	health() {
		return { status: "prueba ok" };
	}
}

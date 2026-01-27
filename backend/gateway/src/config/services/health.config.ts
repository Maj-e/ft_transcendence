// backend/gateway/src/config/services/health.config.ts

/*crear un objeto que describe el estado de un servicio de salud*/
export function buildHealthPayload()
{
	return {
		status: "ok",
		service: "gateway",
		timestamp: Date.now(),
	};
}

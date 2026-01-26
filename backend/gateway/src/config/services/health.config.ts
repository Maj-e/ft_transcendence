<<<<<<< HEAD
=======
// backend/gateway/src/config/services/health.config.ts

>>>>>>> feature/gateway-service
/*crear un objeto que describe el estado de un servicio de salud*/
export function buildHealthPayload()
{
	return {
		status: "ok",
		service: "gateway",
		timestamp: Date.now(),
	};
}

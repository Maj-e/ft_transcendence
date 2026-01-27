// backend/gateway/src/config/services/health.config.ts

/*create an object describing the state of a health service*/
export function buildHealthPayload()
{
	return {
		status: "ok",
		service: "gateway",
		timestamp: Date.now(),
	};
}

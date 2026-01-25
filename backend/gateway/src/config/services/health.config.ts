export function buildHealthPayload() {
	return {
		status: "ok",
		service: "gateway",
		timestamp: Date.now(),
	};
}

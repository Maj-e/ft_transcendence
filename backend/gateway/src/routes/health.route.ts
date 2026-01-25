import { buildHealthPayload } from "../config/services/health.config";

export function handleHealth(req: Request, res: Response) {
	const payload = buildHealthPayload();
	res.writeHead(200, { "Content-Type": "application/json" });
	res.end(JSON.stringify(payload));
}

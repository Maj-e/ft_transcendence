<<<<<<< HEAD
=======
// backend/gateway/src/routes/health.route.ts

>>>>>>> feature/gateway-service
import { buildHealthPayload } from "../config/services/health.config";

/*Manejador de la ruta de salud del sistema*/
export function handleHealth(req: Request, res: Response)
{
	const payload = buildHealthPayload();
	res.writeHead(200, { "Content-Type": "application/json" });
	res.end(JSON.stringify(payload));
}

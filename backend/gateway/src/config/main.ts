<<<<<<< HEAD
=======
// backend/gateway/src/config/main.ts

>>>>>>> feature/gateway-service
import http from "http";
import { routes } from "./app.module";
import { matchService } from "./services/registry";
import { proxyRequest } from "../routes/proxy.route";
<<<<<<< HEAD

/*Obtener el puerto del entorno o usar 3000 por defecto*/
const port = Number(process.env.PORT ?? 3000);
=======
import { sendMonitorEvent } from "./services/monitor.client";

const env = process.env;

/*Obtener el puerto del entorno o usar 3000 por defecto*/
const port = Number(env.PORT ?? 3000);
>>>>>>> feature/gateway-service

/*Crear el servidor HTTP*/
const server = http.createServer((req, res) =>
{
	/*Procesar la URL*/
	const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);

<<<<<<< HEAD
	/*Proxy a microservicios si coincide con un prefijo /api/<service>*/
	const service = matchService(url.pathname);
	if (service)
	{
=======
	const pathname = url.pathname;
	const method = req.method ?? "GET";

	/*Proxy a microservicios si coincide con un prefijo /api/<service>*/
	const service = matchService(pathname);
	if (service)
	{
		if (!pathname.startsWith("/api/monitor"))
		{
			void sendMonitorEvent({
				type: "audit",
				source: "gateway",
				message: "Proxy request",
				payload: {
					method,
					path: pathname,
					service: service.key,
				},
			});
		}
>>>>>>> feature/gateway-service
		proxyRequest(req, res, service.target, service.basePath);
		return;
	}

	/*Buscar la ruta que coincide con el método y el path*/
	const match = routes.find(
<<<<<<< HEAD
		(r) => r.method === (req.method ?? "GET") && r.path === url.pathname,
=======
		(r) => r.method === method && r.path === pathname,
>>>>>>> feature/gateway-service
	);

	/*Si no se encuentra la ruta*/
	if (!match)
	{
		res.writeHead(404, { "Content-Type": "application/json" });
		res.end(JSON.stringify({ status: "not_found" }));
		return;
	}

<<<<<<< HEAD
=======
	if (!pathname.startsWith("/api/monitor"))
	{
		void sendMonitorEvent({
			type: "info",
			source: "gateway",
			message: "Route request",
			payload: { method, path: pathname },
		});
	}

>>>>>>> feature/gateway-service
	/*Si la ruta existe, ejecutamos su handler*/
	match.handler(req as Request, res as Response);
});

/*Iniciar el servidor en el puerto especificado*/
server.listen(port, () =>
{
	console.log(`[gateway] listening on :${port}`);
});

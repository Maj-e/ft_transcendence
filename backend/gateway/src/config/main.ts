import http from "http";
import { routes } from "./app.module";
import { matchService } from "./services/registry";
import { proxyRequest } from "../routes/proxy.route";

const env = process.env;

/*Obtener el puerto del entorno o usar 3000 por defecto*/
const port = Number(env.PORT ?? 3000);

/*Crear el servidor HTTP*/
const server = http.createServer((req, res) =>
{
	/*Procesar la URL*/
	const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);

	/*Proxy a microservicios si coincide con un prefijo /api/<service>*/
	const service = matchService(url.pathname);
	if (service)
	{
		proxyRequest(req, res, service.target, service.basePath);
		return;
	}

	/*Buscar la ruta que coincide con el método y el path*/
	const match = routes.find(
		(r) => r.method === (req.method ?? "GET") && r.path === url.pathname,
	);

	/*Si no se encuentra la ruta*/
	if (!match)
	{
		res.writeHead(404, { "Content-Type": "application/json" });
		res.end(JSON.stringify({ status: "not_found" }));
		return;
	}

	/*Si la ruta existe, ejecutamos su handler*/
	match.handler(req as Request, res as Response);
});

/*Iniciar el servidor en el puerto especificado*/
server.listen(port, () =>
{
	console.log(`[gateway] listening on :${port}`);
});

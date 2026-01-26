// backend/gateway/src/routes/proxy.route.ts

import http from "http"; // para realizar solicitudes HTTP
import https from "https"; // para realizar solicitudes HTTPS
import type { IncomingMessage, ServerResponse } from "http"; // tipos de Node.js

// Construir la URL de destino para la solicitud proxy
function buildTargetUrl(
					baseUrl: string,
					pathname: string,
					search: string,
					basePath: string,
				): URL
{
	// Crear una nueva URL basada en la URL base proporcionada
	const target = new URL(baseUrl);
	
	let suffix: string;

	// comprobamos si pathname empieza con basePath
	if (pathname.startsWith(basePath))
	{
		// cortamos la parte del basePath del pathname
		const slice = pathname.slice(basePath.length);

		// si después de cortar queda vacío, usamos "/"
		if (slice === "")
			suffix = "/";
		else
			suffix = slice;	
	}
	else // si pathname no empieza con basePath, lo dejamos tal cual
		suffix = pathname;
	
	const cleanBasePath = target.pathname.replace(/\/$/, "");

	let cleanSuffix: string;

	if (suffix.startsWith("/"))
		cleanSuffix = suffix;
	else
		cleanSuffix = `/${suffix}`;

	target.pathname = `${cleanBasePath}${cleanSuffix}`;
	target.search = search;
	return target;
}

export function proxyRequest(
						req: IncomingMessage,
						res: ServerResponse,
						baseUrl: string,
						basePath: string,
					): void
{
	// 1. Obtenemos la ruta de la petición
	let	path: string;

	if (req.url === null || req.url === undefined)
		path = "/";
	else
		path = req.url;

	// 2. Obtenemos el host de las cabeceras
	let host: string;

	if (req.headers.host === null || req.headers.host === undefined)
		host = "localhost";
	else
		host = req.headers.host;

	// 3. Construimos la URL de destino
	const base = "http://" + host;

	const incoming = new URL(path, base);

	const target = buildTargetUrl(baseUrl, incoming.pathname, incoming.search, basePath);

	// 4. Realizamos la solicitud proxy
	let client: typeof http | typeof https;

	if (target.protocol === "https:")
		client = https;
	else
		client = http;

	// 5. Configuramos la solicitud proxy
	const proxy = client.request(
		{
			protocol: target.protocol,
			hostname: target.hostname,
			port: target.port,
			method: req.method,
			path: `${target.pathname}${target.search}`,
			headers: {
				...req.headers,
				host: target.host,
			},
		},
		(proxyRes: { statusCode: any; headers: any; pipe: (arg0: ServerResponse, arg1: { end: boolean; }) => void; }) =>
		{
			res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
			proxyRes.pipe(res, { end: true });
		},
	);

	// 6. Manejo de errores en la solicitud proxy
	proxy.on("error", () =>
	{
		res.writeHead(502, { "Content-Type": "application/json" });
		res.end(JSON.stringify({ status: "bad_gateway" }));
	});

	// 7. Enviar la solicitud original al proxy
	req.pipe(proxy, { end: true });
}
import http from "http";
import https from "https";
import type { IncomingMessage, ServerResponse } from "http";

function buildTargetUrl(
	baseUrl: string,
	pathname: string,
	search: string,
	basePath: string,
): URL
{
	const target = new URL(baseUrl);
	const suffix = pathname.startsWith(basePath)
		? pathname.slice(basePath.length) || "/"
		: pathname;
	const cleanBasePath = target.pathname.replace(/\/$/, "");
	const cleanSuffix = suffix.startsWith("/") ? suffix : `/${suffix}`;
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
	const incoming = new URL(
		req.url ?? "/",
		`http://${req.headers.host ?? "localhost"}`,
	);
	const target = buildTargetUrl(baseUrl, incoming.pathname, incoming.search, basePath);

	const client = target.protocol === "https:" ? https : http;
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
		(proxyRes) =>
		{
			res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
			proxyRes.pipe(res, { end: true });
		},
	);

	proxy.on("error", () =>
	{
		res.writeHead(502, { "Content-Type": "application/json" });
		res.end(JSON.stringify({ status: "bad_gateway" }));
	});

	req.pipe(proxy, { end: true });
}
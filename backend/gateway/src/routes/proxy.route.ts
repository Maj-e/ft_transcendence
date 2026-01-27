// backend/gateway/src/routes/proxy.route.ts

import http from "http"; // to make HTTP requests
import https from "https"; // to make HTTPS requests
import type { IncomingMessage, ServerResponse } from "http"; // Node.js types

// Build the target URL for the proxy request
function buildTargetUrl(
					baseUrl: string,
					pathname: string,
					search: string,
					basePath: string,
				): URL
{
	// Create a new URL based on the provided base URL
	const target = new URL(baseUrl);
	
	let suffix: string;

	// check if pathname starts with basePath
	if (pathname.startsWith(basePath))
	{
		// cut the basePath part from the pathname
		const slice = pathname.slice(basePath.length);

		// if empty after cutting, use "/"
		if (slice === "")
			suffix = "/";
		else
			suffix = slice;	
	}
	else // if pathname does not start with basePath, leave it as is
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
	// 1. Get the request path
	let	path: string;

	if (req.url === null || req.url === undefined)
		path = "/";
	else
		path = req.url;

	// 2. Get the host from headers
	let host: string;

	if (req.headers.host === null || req.headers.host === undefined)
		host = "localhost";
	else
		host = req.headers.host;

	// 3. Build the target URL
	const base = "http://" + host;

	const incoming = new URL(path, base);

	const target = buildTargetUrl(baseUrl, incoming.pathname, incoming.search, basePath);

	// 4. Make the proxy request
	let client: typeof http | typeof https;

	if (target.protocol === "https:")
		client = https;
	else
		client = http;

	// 5. Configure the proxy request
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

	// 6. Handle proxy request errors
	proxy.on("error", () =>
	{
		res.writeHead(502, { "Content-Type": "application/json" });
		res.end(JSON.stringify({ status: "bad_gateway" }));
	});

	// 7. Send the original request to the proxy
	req.pipe(proxy, { end: true });
}
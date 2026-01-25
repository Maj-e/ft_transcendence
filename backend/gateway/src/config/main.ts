import http from "http";
import { routes } from "./app.module";

const port = Number(process.env.PORT ?? 3000);

const server = http.createServer((req, res) => {
	const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
	const match = routes.find(
		(r) => r.method === (req.method ?? "GET") && r.path === url.pathname,
	);

	if (!match) {
		res.writeHead(404, { "Content-Type": "application/json" });
		res.end(JSON.stringify({ status: "not_found" }));
		return;
	}

	match.handler(req as Request, res as Response);
});

server.listen(port, () => {
	console.log(`[gateway] listening on :${port}`);
});

// backend/services/monitor/src/main.ts
import express from "express";
import bodyParser from "body-parser";
import { getStats, insertEvent, listEvents, type MonitorEventInput } from "./db";

const env = process.env;
const port = Number(env.PORT ?? 3000);

const app = express();

app.use(bodyParser.json({ limit: "256kb" }));

app.use((req, res, next) =>
{
	res.setHeader("Access-Control-Allow-Origin", "*");
	res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
	res.setHeader("Access-Control-Allow-Headers", "Content-Type");
	if (req.method === "OPTIONS")
	{
		res.sendStatus(204);
		return;
	}
	next();
});

type Client = {
	id: number;
	res: express.Response;
	keepAlive: NodeJS.Timeout;
};

const clients = new Map<number, Client>();
let clientId = 0;

function broadcast(event: unknown)
{
	const payload = `data: ${JSON.stringify(event)}\n\n`;
	for (const client of clients.values())
	{
		client.res.write(payload);
	}
}

app.get("/health", (_req, res) =>
{
	res.status(200).json({ status: "ok", service: "monitor", timestamp: Date.now() });
});

app.get("/events", (req, res) =>
{
	const limitRaw = req.query.limit;
	const limit = typeof limitRaw === "string" ? Number(limitRaw) : 50;
	const events = listEvents(Number.isFinite(limit) ? limit : 50);
	res.status(200).json({ events });
});

app.get("/stats", (_req, res) =>
{
	res.status(200).json(getStats());
});

app.post("/events", (req, res) =>
{
	const body = req.body as MonitorEventInput | undefined;
	if (!body || typeof body !== "object")
	{
		res.status(400).json({ status: "invalid_payload" });
		return;
	}

	const type = typeof body.type === "string" ? body.type.trim() : "";
	const message = typeof body.message === "string" ? body.message.trim() : "";
	const source = typeof body.source === "string" ? body.source.trim() : "";

	if (!type || !message)
	{
		res.status(400).json({ status: "missing_fields" });
		return;
	}

	const event = insertEvent({
		type,
		source: source || "unknown",
		message,
		payload: body.payload ?? null,
	});

	broadcast(event);
	res.status(201).json({ event });
});

app.get("/stream", (req, res) =>
{
	res.writeHead(200, {
		"Content-Type": "text/event-stream",
		"Cache-Control": "no-cache",
		Connection: "keep-alive",
		"X-Accel-Buffering": "no",
	});

	res.write(": connected\n\n");

	const id = ++clientId;
	const keepAlive = setInterval(() =>
	{
		res.write(": keep-alive\n\n");
	}, 15000);

	clients.set(id, { id, res, keepAlive });

	req.on("close", () =>
	{
		const client = clients.get(id);
		if (client)
		{
			clearInterval(client.keepAlive);
			clients.delete(id);
		}
	});
});

app.listen(port, () =>
{
	console.log(`[monitor] listening on :${port}`);
});

// backend/services/monitor/src/db.ts
import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

export type MonitorEvent = {
	id: number;
	type: string;
	source: string;
	message: string;
	payload: unknown | null;
	createdAt: number;
};

export type MonitorEventInput = {
	type: string;
	source?: string;
	message: string;
	payload?: unknown;
};

const dataDir = process.env.MONITOR_DATA_DIR ?? path.join(process.cwd(), "data");

if (!fs.existsSync(dataDir))
{
	fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "monitor.sqlite");
const db = new Database(dbPath);

db.pragma("journal_mode = WAL");

db.exec(`
	CREATE TABLE IF NOT EXISTS events (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		type TEXT NOT NULL,
		source TEXT NOT NULL,
		message TEXT NOT NULL,
		payload TEXT,
		created_at INTEGER NOT NULL
	);
`);

// ─── Indexes para queries frecuentes ────────────────────────────────────

db.exec(`CREATE INDEX IF NOT EXISTS idx_events_type ON events(type);`);
db.exec(`CREATE INDEX IF NOT EXISTS idx_events_source ON events(source);`);
db.exec(`CREATE INDEX IF NOT EXISTS idx_events_created_at ON events(created_at DESC);`);

const insertEventStmt = db.prepare(
	"INSERT INTO events (type, source, message, payload, created_at) VALUES (@type, @source, @message, @payload, @created_at)",
);

const listEventsStmt = db.prepare(
	"SELECT id, type, source, message, payload, created_at FROM events ORDER BY created_at DESC LIMIT ?",
);

const statsByTypeStmt = db.prepare(
	"SELECT type, COUNT(*) as count FROM events GROUP BY type ORDER BY count DESC",
);

const totalCountStmt = db.prepare("SELECT COUNT(*) as count FROM events");

export function insertEvent(input: MonitorEventInput): MonitorEvent
{
	const createdAt = Date.now();
	const payload = input.payload !== undefined ? JSON.stringify(input.payload) : null;
	const source = input.source?.trim() || "unknown";

	const result = insertEventStmt.run({
		type: input.type,
		source,
		message: input.message,
		payload,
		created_at: createdAt,
	});

	return {
		id: Number(result.lastInsertRowid),
		type: input.type,
		source,
		message: input.message,
		payload: input.payload ?? null,
		createdAt,
	};
}

export function listEvents(limit = 50): MonitorEvent[]
{
	const rows = listEventsStmt.all(Math.max(1, Math.min(limit, 500))) as Array<{
		id: number;
		type: string;
		source: string;
		message: string;
		payload: string | null;
		created_at: number;
	}>;

	return rows.map((row) => ({
		id: row.id,
		type: row.type,
		source: row.source,
		message: row.message,
		payload: row.payload ? JSON.parse(row.payload) : null,
		createdAt: row.created_at,
	}));
}

export function getStats()
{
	const total = (totalCountStmt.get() as { count: number }).count;
	const byType = statsByTypeStmt.all() as Array<{ type: string; count: number }>;

	return {
		total,
		byType,
	};
}

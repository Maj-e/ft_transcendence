export type MonitorEventInput = {
	type: string;
	source?: string;
	message: string;
	payload?: unknown;
};

const env = process.env;
const monitorBase = env.MONITOR_SERVICE_URL ?? "http://monitor:3000";

function buildMonitorUrl(path: string): string
{
	return new URL(path, monitorBase).toString();
}

export async function sendMonitorEvent(input: MonitorEventInput): Promise<void>
{
	try
	{
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), 1500);

		await fetch(buildMonitorUrl("/events"), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(input),
			signal: controller.signal,
		});

		clearTimeout(timeout);
	}
	catch
	{
		// ignore monitor errors to avoid blocking requests
	}
}
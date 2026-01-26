// frontend/src/pages/monitor/Monitor.tsx

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
	createMonitorEvent,
	createMonitorStream,
	getMonitorEvents,
	getMonitorStats,
	type MonitorEvent,
	type MonitorEventInput,
} from "../../lib/api";
import "./Monitor.css";

type StreamStatus = "connecting" | "open" | "error";

const defaultForm: MonitorEventInput = {
	type: "info",
	source: "frontend",
	message: "",
	payload: { page: "monitor" },
};

export default function Monitor()
{
	const [history, setHistory] = useState<MonitorEvent[]>([]);
	const [live, setLive] = useState<MonitorEvent[]>([]);
	const [status, setStatus] = useState<StreamStatus>("connecting");
	const [stats, setStats] = useState<{ total: number; byType: Array<{ type: string; count: number }> } | null>(null);
	const [form, setForm] = useState<MonitorEventInput>(defaultForm);
	const [payloadText, setPayloadText] = useState<string>(JSON.stringify(defaultForm.payload, null, 2));
	const [error, setError] = useState<string>("");

	useEffect(() =>
	{
		let active = true;
		getMonitorEvents(100)
			.then((events) =>
			{
				if (active)
					setHistory(events);
			})
			.catch(() =>
			{
				if (active)
					setError("No se pudo cargar el historial.");
			});

		getMonitorStats()
			.then((data) =>
			{
				if (active)
					setStats(data);
			})
			.catch(() =>
			{
				if (active)
					setStats(null);
			});

		return () =>
		{
			active = false;
		};
	}, []);

	useEffect(() =>
	{
		const stream = createMonitorStream();
		setStatus("connecting");

		stream.onopen = () =>
		{
			setStatus("open");
		};

		stream.onerror = () =>
		{
			setStatus("error");
		};

		stream.onmessage = (event) =>
		{
			try
			{
				const incoming = JSON.parse(event.data) as MonitorEvent;
				setLive((prev) => [incoming, ...prev].slice(0, 20));
				setHistory((prev) => [incoming, ...prev].slice(0, 200));
				getMonitorStats()
					.then(setStats)
					.catch(() => undefined);
			}
			catch
			{
				// ignore malformed event
			}
		};

		return () =>
		{
			stream.close();
		};
	}, []);

	const totalLabel = stats ? stats.total : history.length;
	const topTypes = useMemo(() => stats?.byType ?? [], [stats]);

	function formatTime(ts: number): string
	{
		return new Date(ts).toLocaleString();
	}

	function handleFormChange<K extends keyof MonitorEventInput>(key: K, value: MonitorEventInput[K])
	{
		setForm((prev) => ({ ...prev, [key]: value }));
	}

	async function submitEvent(event: FormEvent)
	{
		event.preventDefault();
		setError("");
		let payload: unknown = null;
		if (payloadText.trim())
		{
			try
			{
				payload = JSON.parse(payloadText);
			}
			catch
			{
				setError("El payload no es JSON válido.");
				return;
			}
		}

		try
		{
			await createMonitorEvent({
				type: form.type,
				source: form.source,
				message: form.message,
				payload,
			});
			setForm((prev) => ({ ...prev, message: "" }));
		}
		catch
		{
			setError("No se pudo enviar el evento.");
		}
	}

	return (
		<div className="monitor-page">
			<header className="monitor-header">
				<div>
					<p className="monitor-eyebrow">Monitor transversal</p>
					<h1>Event Collector</h1>
					<p className="monitor-subtitle">
						Historial y eventos en directo desde los microservicios.
					</p>
				</div>
				<div className={`monitor-status monitor-status--${status}`}>
					<span className="monitor-dot" />
					{status === "open" ? "Conectado" : status === "error" ? "Desconectado" : "Conectando"}
				</div>
			</header>

			<section className="monitor-grid">
				<div className="monitor-card">
					<h2>Resumen</h2>
					<div className="monitor-metrics">
						<div>
							<p className="monitor-metric-label">Total eventos</p>
							<p className="monitor-metric-value">{totalLabel}</p>
						</div>
						<div>
							<p className="monitor-metric-label">Tipos principales</p>
							<div className="monitor-tags">
								{topTypes.length === 0 && <span className="monitor-tag">sin datos</span>}
								{topTypes.slice(0, 5).map((item) => (
									<span key={item.type} className="monitor-tag">
										{item.type} · {item.count}
									</span>
								))}
							</div>
						</div>
					</div>
				</div>

				<div className="monitor-card">
					<h2>Publicar evento</h2>
					<form className="monitor-form" onSubmit={submitEvent}>
						<div className="monitor-field">
							<label>Tipo</label>
							<select
								value={form.type}
								onChange={(event) => handleFormChange("type", event.target.value)}
							>
								<option value="info">info</option>
								<option value="warning">warning</option>
								<option value="error">error</option>
								<option value="audit">audit</option>
							</select>
						</div>
						<div className="monitor-field">
							<label>Origen</label>
							<input
								value={form.source}
								onChange={(event) => handleFormChange("source", event.target.value)}
								placeholder="gateway, auth, frontend..."
							/>
						</div>
						<div className="monitor-field monitor-field--full">
							<label>Mensaje</label>
							<input
								value={form.message}
								onChange={(event) => handleFormChange("message", event.target.value)}
								placeholder="Describe el evento"
								required
							/>
						</div>
						<div className="monitor-field monitor-field--full">
							<label>Payload (JSON)</label>
							<textarea
								rows={4}
								value={payloadText}
								onChange={(event) => setPayloadText(event.target.value)}
							/>
						</div>
						<button type="submit" className="monitor-button">
							Enviar
						</button>
						{error && <p className="monitor-error">{error}</p>}
					</form>
				</div>
			</section>

			<section className="monitor-grid">
				<div className="monitor-card">
					<h2>En directo</h2>
					<ul className="monitor-list">
						{live.length === 0 && <li className="monitor-empty">Esperando eventos...</li>}
						{live.map((item) => (
							<li key={`live-${item.id}`} className={`monitor-item monitor-item--${item.type}`}>
								<div>
									<p className="monitor-item-title">{item.message}</p>
									<p className="monitor-item-meta">
										{item.type} · {item.source} · {formatTime(item.createdAt)}
									</p>
								</div>
							</li>
						))}
					</ul>
				</div>

				<div className="monitor-card">
					<h2>Historial</h2>
					<ul className="monitor-list">
						{history.length === 0 && <li className="monitor-empty">No hay eventos registrados.</li>}
						{history.map((item) => (
							<li key={`history-${item.id}`} className={`monitor-item monitor-item--${item.type}`}>
								<div>
									<p className="monitor-item-title">{item.message}</p>
									<p className="monitor-item-meta">
										{item.type} · {item.source} · {formatTime(item.createdAt)}
									</p>
								</div>
								{item.payload && (
									<pre className="monitor-payload">{JSON.stringify(item.payload, null, 2)}</pre>
								)}
							</li>
						))}
					</ul>
				</div>
			</section>
		</div>
	);
}

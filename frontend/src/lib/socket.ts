/*
io es la función que nos permite conectarnos a un servidor de WebSocket usando Socket.IO.

Socket es el tipo de la conexión, útil para TypeScript, para que sepamos qué métodos y propiedades tiene el socket.
*/
import { io, Socket } from "socket.io-client";

/*Configurar la URL del servidor de WebSocket*/
const SOCKET_URL = ((import.meta as any).env?.VITE_SOCKET_URL as string) ?? "";

type Callback = (...args: any[]) => void;

class MockSocket {
	private handlers: Map<string, Set<Callback>> = new Map();
	public state: any = { players: [] };

	on(event: string, cb: Callback) {
		const s = this.handlers.get(event) ?? new Set();
		s.add(cb);
		this.handlers.set(event, s);
	}
	off(event: string, cb?: Callback) {
		if (!cb) return this.handlers.delete(event);
		const s = this.handlers.get(event);
		if (!s) return;
		s.delete(cb);
	}
	emit(event: string, payload?: any) {
		if (event === "move") {
			const { playerId, target } = payload || {};
			const p = this.state.players.find((pl: any) => pl.id === playerId);
			if (p) {
				setTimeout(() => {
					p.cellX = target.x;
					p.cellY = target.y;
					this.emitServerEvent("gameState", { players: this.state.players });
				}, 200);
			}
			return;
		}
	}
	emitServerEvent(event: string, payload?: any) {
		const s = this.handlers.get(event);
		if (!s) return;
		for (const cb of Array.from(s)) cb(payload);
	}
}

let realSocket: Socket | null = null;
let mockSocket: MockSocket | null = null;

export function getSocket() {
	if (SOCKET_URL) {
		if (!realSocket) realSocket = io(SOCKET_URL, { transports: ["websocket"] });
		return realSocket as unknown as any;
	}
	if (!mockSocket) mockSocket = new MockSocket();
	return mockSocket as unknown as any;
}

export function createMockGame(size: number) {
	if (!mockSocket) mockSocket = new MockSocket();
	const map = Array.from({ length: size }, () => Array.from({ length: size }, () => 0));
	mockSocket.state.map = map;
	mockSocket.state.nextPlayerId = 1;
	return { gameId: "mock", map };
}

export function joinMockGame(gameId: string, input: { name: string; class?: string }) {
	if (!mockSocket) mockSocket = new MockSocket();
	const id = mockSocket.state.nextPlayerId++;
	const size = mockSocket.state.map?.length ?? 13;
	let x = Math.floor(Math.random() * size);
	let y = Math.floor(Math.random() * size);
	for (let i = 0; i < size * size; i++) {
		const nx = Math.floor(Math.random() * size);
		const ny = Math.floor(Math.random() * size);
		const conflict = mockSocket.state.players.find((p: any) => p.cellX === nx && p.cellY === ny);
		if (!conflict) { x = nx; y = ny; break; }
	}
	const player = { id, type: "square", name: input.name, class: input.class ?? "ranger", cellX: x, cellY: y, actionPoints: 2 };
	mockSocket.state.players.push(player);
	setTimeout(() => mockSocket!.emitServerEvent("gameState", { players: mockSocket!.state.players }), 50);
	return { player, gameState: { players: mockSocket.state.players } };
}

export default undefined;

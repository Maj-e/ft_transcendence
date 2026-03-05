/*
io es la función que nos permite conectarnos a un servidor de WebSocket usando Socket.IO.

Socket es el tipo de la conexión, útil para TypeScript, para que sepamos qué métodos y propiedades tiene el socket.
*/
import { io, Socket } from "socket.io-client";

/*Configurar la URL del servidor de WebSocket*/
const SOCKET_URL = ((import.meta as any).env?.VITE_SOCKET_URL as string) ?? "";

let realSocket: Socket | null = null;

/**
 * Returns the Socket.IO client instance.
 * When VITE_SOCKET_URL is set it connects to the real gateway;
 * otherwise returns null (no backend available yet).
 */
export function getSocket(): Socket | null {
	if (!SOCKET_URL) return null;
	if (!realSocket) realSocket = io(SOCKET_URL, { transports: ["websocket"] });
	return realSocket;
}

export default undefined;

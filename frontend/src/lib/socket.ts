/*
io es la función que nos permite conectarnos a un servidor de WebSocket usando Socket.IO.

Socket es el tipo de la conexión, útil para TypeScript, para que sepamos qué métodos y propiedades tiene el socket.
*/
import { io, Socket } from "socket.io-client";

/*Configurar la URL del servidor de WebSocket*/
// Tomamos la URL del servidor desde las variables de entorno
// Si no hay valor, usamos "http://localhost:3000" como valor por defecto
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL ?? "http://localhost:3000";

/*Variable para almacenar la conexión del socket*/
// Aquí vamos a guardar la conexión al servidor
// Inicialmente es null porque todavía no nos hemos conectado
let socket: Socket | null = null;

/*Función para obtener la conexión del socket*/
export function getSocket()
{
  	// Si aún no existe la conexión
  	if (!socket)
	{
    	// Creamos la conexión al servidor usando la URL
    	// y le decimos que use solo WebSocket como transporte
    	socket = io(SOCKET_URL, { transports: ["websocket"] });
  	}

  	// Devolvemos la conexión (ya sea nueva o existente)
  	return socket;
}

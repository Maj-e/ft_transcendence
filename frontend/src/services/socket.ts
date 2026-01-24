import { io, Socket } from 'socket.io-client';

const SOCKET_URL = 'http://10.12.9.3:3000'; // tu IP
export const socket: Socket = io(SOCKET_URL);

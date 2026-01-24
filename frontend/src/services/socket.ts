import { io } from 'socket.io-client';

export const socket = io(window.location.host, {
  transports: ['websocket'],
  secure: true, // necesario porque tu proxy va por HTTPS
});

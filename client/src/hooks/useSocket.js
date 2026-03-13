import { io } from 'socket.io-client';

let socket = null;

export function getSocket(url) {
  if (!socket || !socket.connected) {
    if (url) socket = io(url, { transports: ['websocket'] });
  }
  return socket;
}
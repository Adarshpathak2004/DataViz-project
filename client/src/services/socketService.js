import { io } from "socket.io-client";
import { SOCKET_URL } from "@/config/env";

// One shared connection for the whole app, created lazily on login and torn
// down on logout — see context/SocketContext.jsx, which is the only module
// that should call connectSocket/disconnectSocket. Everything else should
// only ever read the socket via useSocket().
let socket = null;

export function connectSocket(token) {
  if (socket) {
    disconnectSocket();
  }

  socket = io(SOCKET_URL, {
    auth: { token },
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 8000,
  });

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
}

export function getSocket() {
  return socket;
}

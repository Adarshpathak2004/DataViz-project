import { createContext, useContext, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import { connectSocket, disconnectSocket } from "@/services/socketService";
import { getToken } from "@/utils/tokenStorage";

export const SocketContext = createContext(null);

// Owns the single Socket.IO connection's lifecycle: connect once the user is
// authenticated, disconnect on logout. Feature code should read the socket
// via useSocket() rather than importing socketService directly, so this
// stays the only place that decides when the connection should exist.
export function SocketProvider({ children }) {
  const { isAuthenticated } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket();
      setSocket(null);
      setIsConnected(false);
      return;
    }

    const token = getToken();
    const instance = connectSocket(token);
    setSocket(instance);

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);

    instance.on("connect", handleConnect);
    instance.on("disconnect", handleDisconnect);

    return () => {
      instance.off("connect", handleConnect);
      instance.off("disconnect", handleDisconnect);
    };
  }, [isAuthenticated]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>{children}</SocketContext.Provider>
  );
}

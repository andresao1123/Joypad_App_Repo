import { UserContext } from "@/contexts/userContext";
import { useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

const API_URL =
  process.env.EXPO_PUBLIC_MODE == "prod"
    ? process.env.EXPO_PUBLIC_JOYPAD_API_HOST?.replace(/\/api\/?$/, "")
    : process.env.EXPO_PUBLIC_JOYPAD_API_HOST_DEV?.replace(/\/api\/?$/, "");

export const useSocket = (): Socket | null => {
  const { user } = useContext(UserContext);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    if (socket) {
      return;
    }

    const newSocket = io(API_URL, {
      transports: ["websocket", "polling"],
      auth: {
        userId: user.id,
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
      timeout: 20000,
    });

    newSocket.on("connect", () => {
      console.log("Socket conectado!");
      console.log("Socket ID:", newSocket.id);
      console.log("Transport:", newSocket.io.engine.transport.name);

      newSocket.emit("registerUserSocket", user.id);
    });

    newSocket.on("connect_error", (error) => {
      console.error("Error de conexión:", error.message);
    });

    newSocket.on("disconnect", (reason) => {
      console.log("Desconectado:", reason);
    });

    newSocket.onAny((eventName, ...args) => {
      console.log(`Evento recibido: ${eventName}`, JSON.stringify(args));
    });

    setSocket(newSocket);

    return () => {
      newSocket.offAny();
      newSocket.disconnect();
      setSocket(null);
    };
  }, [user?.id]);

  return socket;
};


import { UserContext } from "@/contexts/userContext";
import { useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";


const API_URL = process.env.EXPO_PUBLIC_JOYPAD_API_HOST?.replace(/\/api\/?$/, "");

export const useSocket = (): Socket | null => {
  const { user } = useContext(UserContext);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    console.log(API_URL)
    if (user?.id && !socket) {
      const newSocket = io(API_URL!, {
        transports: ["websocket"],
        auth: {
          userId: user.id,
        },
      });

      setSocket(newSocket);

      console.log("Socket connected:", newSocket.connected);

      return () => {
        newSocket.disconnect();
        setSocket(null);
      };
    }
  }, [user]);

  return socket;
};

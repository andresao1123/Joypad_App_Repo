import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useRouter } from "expo-router";
import { UserContext } from "@/contexts/userContext";

interface SocketContextValue {
  socket: Socket | null;
}

const SocketContext = createContext<SocketContextValue>({ socket: null });

export const useSocket = () => useContext(SocketContext);

interface Props {
  children: React.ReactNode;
}

const hostWithApi =
  process.env.EXPO_PUBLIC_MODE === "prod"
    ? process.env.EXPO_PUBLIC_JOYPAD_API_HOST!
    : process.env.EXPO_PUBLIC_JOYPAD_API_HOST_DEV!;

const host = hostWithApi.replace(/\/api$/, "");

export const SocketProvider: React.FC<Props> = ({ children }) => {
  const { user, setUser } = useContext(UserContext);
  const [socket, setSocket] = useState<Socket | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!user?.id) return;

    const s = io(host, {
      auth: { userId: user.id },
    });

    setSocket(s);

    const handleEmailVerified = (data: any) => {
      const { success, user: updatedUser } = data;
      if (!success) return;
      setUser(updatedUser);
      router.replace("/(tabs)");
    };

    s.on("emailVerified", handleEmailVerified);

    return () => {
      s.off("emailVerified", handleEmailVerified);
      s.disconnect();
    };
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};

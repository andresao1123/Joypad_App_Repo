// contexts/UserContext.tsx
import React, { createContext, useState, useEffect, ReactNode } from "react";
import * as SecureStore from "expo-secure-store";
import { User } from "@/models/user";
import { authenticatedFetch } from "@/hooks/joypad_api/client/auth";

type UserContextType = {
  user: User | null;
  setUser: (user: User | null) => void;
  loading: boolean;
  logOut: () => Promise<void>;
  logIn: (user: string, password: string) => Promise<Object>;
};

export const UserContext = createContext<UserContextType>({
  user: null,
  setUser: () => {},
  loading: true,
  logOut: async () => Promise.resolve(),
  logIn: async () => Promise.resolve(false),
});

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      const value = await SecureStore.getItemAsync("userLogged");
      const userParsed = value ? JSON.parse(value) : null;
      if (userParsed?.profile?.birthday) {
        userParsed.profile.birthday = new Date(userParsed.profile.birthday);
      }
      setUserState(userParsed);
      setLoading(false);
    }
    loadUser();
  }, []);

  const logOut = async () => {
    await SecureStore.deleteItemAsync("userLogged");
    setUser(null);
  };

  const logIn = async (user: string, password: string): Promise<Object> => {
    const loggedInUser = await authenticatedFetch("/auth/login", {
      method: "POST",
      body: { email: user, password: password },
    });
    if (loggedInUser.success) {
      await SecureStore.setItemAsync(
        "userLogged",
        JSON.stringify(loggedInUser.user)
      );
      if (loggedInUser.profile?.birthday) {
        loggedInUser.profile.birthday = new Date(loggedInUser.profile.birthday);
      }
      setUser(loggedInUser.user);

      return Promise.resolve(loggedInUser);
    } else {
      return Promise.resolve(loggedInUser);
    }
  };

  const setUser = async (newUser: User | null) => {
    if (newUser) {
      await SecureStore.setItemAsync("userLogged", JSON.stringify(newUser));
    } else {
      await SecureStore.deleteItemAsync("userLogged");
    }
    setUserState(newUser);
  };

  return (
    <UserContext.Provider value={{ user, setUser, loading, logOut, logIn }}>
      {children}
    </UserContext.Provider>
  );
};

// contexts/UserContext.tsx
import React, { createContext, useState, useEffect, ReactNode } from "react";
import * as SecureStore from "expo-secure-store";
import { User } from "@/models/user";
import { authenticatedFetch } from "@/hooks/joypad_api/client/auth";
import * as Application from "expo-application";
import * as Device from "expo-device";

type UserContextType = {
  user: User | null;
  setUser: (user: User | null) => void;
  loading: boolean;
  logOut: () => Promise<void>;
  logIn: (user: string, password: string) => Promise<Object>;
  finish_login: (user_to_log_in: User, save_device: boolean) => Promise<Object>;
};

export const UserContext = createContext<UserContextType>({
  user: null,
  setUser: () => {},
  loading: true,
  logOut: async () => Promise.resolve(),
  logIn: async () => Promise.resolve(false),
  finish_login: async () => Promise.resolve(false),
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

  const saveDevice = async (user_to_log_in: User) => {
    const deviceId =
      Application.getAndroidId() ||
      (await Application.getIosIdForVendorAsync()) ||
      "unknown-id";
    const deviceName =
      Device.deviceName ?? Device.modelName ?? "Unknown Device";

    const fullName = `${Device.brand ?? ""} ${deviceName}`.trim();

    const fullDeviceBuilt = `${fullName} (${deviceId})`;
    user_to_log_in!.settings!.saved_devices = fullDeviceBuilt;
    const updated_settings_response = await authenticatedFetch(
      "/settings/update-settings",
      {
        method: "PUT",
        body: {
          user_id: user_to_log_in?.id,
          user_settings: user_to_log_in?.settings,
        },
      }
    );
  };

  const finish_login = async (
    loggedInUser: User,
    save_device: boolean = false
  ): Promise<Object> => {
    if (save_device) {
      await saveDevice(loggedInUser);
    }

    await SecureStore.setItemAsync(
      "userLogged",
      JSON.stringify(loggedInUser)
    );

    setUser(loggedInUser);

    return Promise.resolve({ success: true, user: loggedInUser });
  };

  const send_otp_code = async () => {

  }

  const logIn = async (
    user: string = "",
    password: string = ""
  ): Promise<Object> => {
    const deviceId =
      Application.getAndroidId() ||
      (await Application.getIosIdForVendorAsync()) ||
      "unknown-id";
    const deviceName =
      Device.deviceName ?? Device.modelName ?? "Unknown Device";

    const fullName = `${Device.brand ?? ""} ${deviceName}`.trim();

    const fullDeviceBuilt = `${fullName} (${deviceId})`;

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
      if (loggedInUser.user.settings!.otp_on) {
        if (
          !loggedInUser.user.settings!.saved_devices.contains(fullDeviceBuilt)
        ) {
          return Promise.resolve({
            success: true,
            otp_redirect: true,
            user: loggedInUser.user,
          });
        }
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
    <UserContext.Provider
      value={{ user, setUser, loading, logOut, logIn, finish_login }}
    >
      {children}
    </UserContext.Provider>
  );
};

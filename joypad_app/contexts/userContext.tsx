// contexts/UserContext.tsx
import { authenticatedFetch } from "@/hooks/joypad_api/client/auth";
import { User } from "@/models/user";
import * as Application from "expo-application";
import * as Device from "expo-device";
import * as SecureStore from "expo-secure-store";
import React, { createContext, ReactNode, useEffect, useState } from "react";
import { Platform } from "react-native";

type UserContextType = {
  user: User | null;
  setUser: (user: User | null) => void;
  loading: boolean;
  logOut: () => Promise<void>;
  logIn: (user: string, password: string) => Promise<object>;
  finish_login: (user_to_log_in: User, save_device: boolean) => Promise<object>;
};

export const UserContext = createContext<UserContextType>({
  user: null,
  setUser: () => {},
  loading: true,
  logOut: async () => Promise.resolve(),
  logIn: async () => Promise.resolve({}),
  finish_login: async () => Promise.resolve({}),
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

  const resolveDeviceIdentifier = async (): Promise<string> => {
    let resolvedDeviceIdentifier = "unknown-id";

    try {
      if (
        Platform.OS === "android" &&
        typeof Application.getAndroidId === "function"
      ) {
        const androidIdentifier = Application.getAndroidId();

        if (androidIdentifier) {
          resolvedDeviceIdentifier = androidIdentifier;
        }
      } else if (
        Platform.OS === "ios" &&
        typeof Application.getIosIdForVendorAsync === "function"
      ) {
        const iosIdentifier = await Application.getIosIdForVendorAsync();

        if (iosIdentifier) {
          resolvedDeviceIdentifier = iosIdentifier;
        }
      }
    } catch (error) {
      console.error("Error getting device ID:", error);
    }

    return resolvedDeviceIdentifier;
  };

  const saveDevice = async (user_to_log_in: User) => {
    const deviceIdentifier = await resolveDeviceIdentifier();
    const deviceName =
      Device.deviceName ?? Device.modelName ?? "Unknown Device";

    const fullName = `${Device.brand ?? ""} ${deviceName}`.trim();

    const fullDeviceBuilt = `${fullName} (${deviceIdentifier})`;
    user_to_log_in!.settings!.saved_devices = fullDeviceBuilt;
    await authenticatedFetch("/settings/update-settings", {
      method: "PUT",
      body: {
        user_id: user_to_log_in?.id,
        user_settings: user_to_log_in?.settings,
      },
    });
  };

  const finish_login = async (
    loggedInUser: User,
    save_device: boolean = false
  ): Promise<object> => {
    if (save_device) {
      await saveDevice(loggedInUser);
    }

    await SecureStore.setItemAsync("userLogged", JSON.stringify(loggedInUser));

    setUser(loggedInUser);

    return Promise.resolve({ success: true, user: loggedInUser });
  };

  const logIn = async (
    user: string = "",
    password: string = ""
  ): Promise<object> => {
    const deviceId = await resolveDeviceIdentifier();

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
      const savedDevices = loggedInUser.user.settings?.saved_devices ?? "";

      if (loggedInUser.user.settings?.otp_on) {
        const isDeviceRegistered = savedDevices.includes(fullDeviceBuilt);

        if (!isDeviceRegistered) {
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

import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const host =
  process.env.EXPO_PUBLIC_MODE == "prod"
    ? process.env.EXPO_PUBLIC_JOYPAD_API_HOST!
    : process.env.EXPO_PUBLIC_JOYPAD_API_HOST_DEV!;

async function getClientId() {
  let clientId = await SecureStore.getItemAsync("clientId");
  if (clientId) return clientId;

  const randomBytes = Array.from(Crypto.getRandomValues(new Uint8Array(16)))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  const timestamp = Date.now().toString(16);
  const dataToHash = timestamp + randomBytes + getDeviceFingerprint();

  clientId = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    dataToHash
  );

  await SecureStore.setItemAsync("clientId", clientId);
  return clientId;
}

function getDeviceFingerprint(): string {
  try {
    const fingerprint = [Platform.OS, Platform.Version].join("|");

    return fingerprint;
  } catch {
    return "unknown";
  }
}

let cachedToken: string | null = null;
let tokenExpiry: number = 0;

export async function fetchToken() {
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  const clientId = await getClientId();

  try {
    const response = await fetch(`${host}/getToken`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "user-agent": "JoypadApp/1.0",
      },
      body: JSON.stringify({ clientId }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.token) {
      throw new Error("No token received from server");
    }

    cachedToken = data.token;
    const expiresInMs = (data.expires_in || 300) * 1000; // Default 5 min
    tokenExpiry = Date.now() + expiresInMs - 30000;

    return cachedToken;
  } catch (error) {
    console.error("Token fetch failed:", error);
    cachedToken = null;
    tokenExpiry = 0;
    throw error;
  }
}

export function clearTokenCache() {
  cachedToken = null;
  tokenExpiry = 0;
}

export function isTokenValid(): boolean {
  return cachedToken !== null && Date.now() < tokenExpiry;
}

export async function authenticatedFetch(
  url: string,
  options: (Omit<RequestInit, "body"> & { body?: any }) & {
    returnRaw?: boolean;
  } = {}
) {
  const token = await fetchToken();

  let body: any = undefined;
  const headersObj: Record<string, string> = {};

  if (options.headers) {
    if (options.headers instanceof Headers) {
      options.headers.forEach((value, key) => {
        headersObj[key] = value;
      });
    } else if (Array.isArray(options.headers)) {
      options.headers.forEach(([key, value]) => {
        headersObj[key] = value;
      });
    } else {
      // ya es un objeto plano
      Object.assign(headersObj, options.headers);
    }
  }

  // Authorization si aplica
  if (token) headersObj["Authorization"] = `Bearer ${token}`;

  if (options.body && options.method?.toUpperCase() !== "GET") {
    if (options.body instanceof FormData) {
      // FormData → no tocar Content-Type
      body = options.body;
    } else if (typeof options.body === "object") {
      // JSON → stringify y Content-Type
      body = JSON.stringify(options.body);
      headersObj["Content-Type"] = "application/json";
    } else {
      body = options.body as BodyInit;
    }
  }

  // Request final
  const authenticatedOptions: RequestInit = {
    ...options,
    method: options.method || "GET",
    headers: headersObj,
    body,
  };

  const response = await fetch(host + url, authenticatedOptions);

  if (response.status === 401 || response.status === 403) {
    clearTokenCache();
    const newToken = await fetchToken();

    authenticatedOptions.headers = {
      ...authenticatedOptions.headers,
      Authorization: `Bearer ${newToken}`,
    };

    const retryResponse = await fetch(host + url, authenticatedOptions);
    if (options.returnRaw) return retryResponse;
    const data = await retryResponse.json();
    return data;
  }
  if (options.returnRaw) return response;
  const data = await response.json();
  return data;
}

export async function resetClientId() {
  await SecureStore.deleteItemAsync("clientId");
  clearTokenCache();
}

export async function requestPasswordReset(email: string) {
  try {
    const data = await authenticatedFetch("/forgot-password", {
      method: "POST",
      body: { email },
    });

    return data;
  } catch (error) {
    console.error("Password reset request failed:", error);

    return {
      success: false,
      error: {
        message: "Unable to send recovery code. Please try again.",
      },
    } as any;
  }
}

export async function recoverPassword(password: string) {
  try {
    const data = await authenticatedFetch("/reset-password", {
      method: "POST",
      body: { password },
    });

    return data;
  } catch (error) {
    console.error("Password recover failed:", error);

    return {
      success: false,
      error: {
        message: "Unable to reset password. Please try again.",
      },
    } as any;
  }
}

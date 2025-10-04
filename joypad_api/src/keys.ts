import fs from "fs";
import path from "path";

export function loadPrivateKey(): Buffer {
  const locations = [
    path.join(__dirname, "../keys/private.pem"),
    "/etc/secrets/private.pem",
  ];

  for (const loc of locations) {
    try {
      return fs.readFileSync(loc);
    } catch {}
  }

  if (process.env.JOYPAD_PRIVATE_KEY) {
    const fixedKey = process.env.JOYPAD_PRIVATE_KEY.replace(/\\n/g, "\n");
    return Buffer.from(fixedKey, "utf-8");
  }

  throw new Error("Private key not found");
}

export function loadPublicKey(): Buffer {
  const locations = [
    path.join(__dirname, "../keys/public.pem"),
    "/etc/secrets/public.pem",
  ];

  for (const loc of locations) {
    try {
      return fs.readFileSync(loc);
    } catch {}
  }

  if (process.env.PUBLIC_KEY_BASE64) {
    return Buffer.from(process.env.PUBLIC_KEY_BASE64, "base64");
  }

  throw new Error("Public key not found");
}

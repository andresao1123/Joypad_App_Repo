import fs from "fs";
import path from "path";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { Request, Response, NextFunction } from "express";
import hashBlacklist from "./hashes_blacklist";

const privateKey = fs.readFileSync(
  path.join(__dirname, "../../keys/private.pem")
);
const publicKey = fs.readFileSync(
  path.join(__dirname, "../../keys/public.pem")
);

const rateLimitMap = new Map<
  string,
  { count: number; resetTime: number; attempts: number }
>();

const hashBlacklistSet = new Set(hashBlacklist);

function isValidClientIdPattern(clientId: string): boolean {
  try {
    if (!/^[0-9a-f]{64}$/.test(clientId)) {
      console.log("regex");
      return false;
    }

    if (hashBlacklistSet.has(clientId)) {
      console.log("blacklisted");
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
}

function cleanupRateLimit() {
  const now = Date.now();
  for (const [key, data] of rateLimitMap.entries()) {
    if (now > data.resetTime + 300000) {
      // Limpiar entradas de más de 5 minutos
      rateLimitMap.delete(key);
    }
  }
}

setInterval(cleanupRateLimit, 300000);

export function generateToken(payload: object) {
  const liveTime = parseInt(process.env.TOKEN_LIVE_TIME || "5") * 60;

  const jwt_token = jwt.sign(payload, privateKey, {
    algorithm: "RS256",
    expiresIn: liveTime,
  });

  return {
    token: jwt_token,
    expires_in: liveTime,
  };
}

export function validateTokenRequest(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { clientId } = req.body;
  const clientIP = (req.ip || req.socket.remoteAddress || "unknown").toString();
  const userAgent = req.headers["user-agent"] || "unknown";

  if (!clientId || typeof clientId !== "string") {
    return res.status(400).json({
      message: "clientId is required and must be a string",
    });
  }

  if (!isValidClientIdPattern(clientId)) {
    console.warn("Invalid clientId attempt:", {
      clientId: clientId.substring(0, 8) + "...",
      ip: clientIP,
      userAgent,
      timestamp: new Date().toISOString(),
    });

    return res.status(401).json({
      message: "Invalid clientId",
    });
  }

  const rateLimitKey = `${clientIP}-${clientId}`;
  const now = Date.now();
  const limit = rateLimitMap.get(rateLimitKey);

  if (limit) {
    if (now < limit.resetTime) {
      if (limit.count >= 10) {
        console.warn("Rate limit exceeded:", {
          key: rateLimitKey,
          attempts: limit.attempts + 1,
          timestamp: new Date().toISOString(),
        });

        return res.status(429).json({
          message: "Too many requests, please try again later",
        });
      }
      limit.count++;
      limit.attempts++;
    } else {
      // Reset counter
      rateLimitMap.set(rateLimitKey, {
        count: 1,
        resetTime: now + 60000,
        attempts: limit.attempts + 1,
      });
    }
  } else {
    rateLimitMap.set(rateLimitKey, {
      count: 1,
      resetTime: now + 60000,
      attempts: 1,
    });
  }

  if (!userAgent.includes("JoypadApp")) {
    console.warn("Invalid User-Agent:", {
      userAgent,
      ip: clientIP,
      clientId: clientId.substring(0, 8) + "...",
      timestamp: new Date().toISOString(),
    });

    return res.status(401).json({
      message: "Invalid client application",
    });
  }

  console.log("Valid token request:", {
    clientId: clientId.substring(0, 8) + "...",
    ip: clientIP,
    userAgent: userAgent.substring(0, 50),
    timestamp: new Date().toISOString(),
  });

  next();
}

export function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  const clientIP = (
    req.ip ||
    req.connection.remoteAddress ||
    "unknown"
  ).toString();

  if (!token) {
    return res.status(401).json({
      message: "Access token required",
    });
  }

  jwt.verify(
    token,
    publicKey,
    { algorithms: ["RS256"] },
    (err, decoded: any) => {
      if (err) {
        console.warn("Invalid token attempt:", {
          error: err.message,
          ip: clientIP,
          timestamp: new Date().toISOString(),
        });

        return res.status(403).json({
          message: "Invalid or expired token",
        });
      }

      if (!decoded.clientId || !isValidClientIdPattern(decoded.clientId)) {
        console.warn("Invalid clientId in token:", {
          clientId: decoded.clientId?.substring(0, 8) + "...",
          ip: clientIP,
          timestamp: new Date().toISOString(),
        });

        return res.status(403).json({
          message: "Invalid client in token",
        });
      }

      if (decoded.role !== "mobile_app") {
        return res.status(403).json({
          message: "Invalid token role",
        });
      }

      const tokenAge = Date.now() - decoded.iat * 1000;
      const maxAge = 24 * 60 * 60 * 1000;
      if (tokenAge > maxAge) {
        return res.status(403).json({
          message: "Token too old",
        });
      }
      console.log("Successful token auth:", {
        clientId: decoded.clientId.substring(0, 8) + "...",
        role: decoded.role,
        ip: clientIP,
        endpoint: req.path,
        timestamp: new Date().toISOString(),
      });

      (req as any).user = decoded;
      next();
    }
  );
}

export function getRateLimitStats() {
  const now = Date.now();
  const activeEntries = Array.from(rateLimitMap.entries())
    .filter(([, data]) => now < data.resetTime)
    .map(([key, data]) => ({
      key,
      count: data.count,
      attempts: data.attempts,
      resetTime: new Date(data.resetTime).toISOString(),
    }));

  return {
    totalActiveEntries: activeEntries.length,
    entries: activeEntries,
  };
}

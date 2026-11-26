import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import { createUnauthorizedError } from "../errors/AppError.js";

export function signAccessToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export function verifyAccessToken(token) {
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const userId = Number(payload.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      throw new Error("Invalid token subject");
    }
    return userId;
  } catch {
    throw createUnauthorizedError("Invalid or expired token", "invalid_token");
  }
}
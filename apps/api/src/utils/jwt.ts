import crypto from "crypto";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";

interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  // C2: jti duy nhất cho mỗi refresh token - rotation + reuse detection.
  jti?: string;
  // C3: password version lúc cấp token - access token cũ bị loại sau đổi mật khẩu.
  tv?: number;
}

export function generateAccessToken(payload: TokenPayload): string {
  const options: SignOptions = {
    algorithm: "HS512",
    expiresIn: env.jwt.expiresIn as SignOptions["expiresIn"],
  };

  return jwt.sign(payload, env.jwt.secret, options);
}

export function generateRefreshToken(payload: TokenPayload): string {
  const options: SignOptions = {
    algorithm: "HS512",
    expiresIn: env.jwt.refreshExpiresIn as SignOptions["expiresIn"],
  };

  return jwt.sign(payload, env.jwt.refreshSecret, options);
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwt.secret, { algorithms: ["HS512"] }) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwt.refreshSecret, { algorithms: ["HS512"] }) as TokenPayload;
}

export function generateTokenPair(payload: TokenPayload) {
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
}

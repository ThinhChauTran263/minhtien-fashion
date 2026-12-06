import { Request, Response, NextFunction } from "express";
import { env } from "../config/env";
import { AppError } from "./error.middleware";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const CSRF_EXEMPT_PREFIXES = [
  "/api/payment/vnpay",
  "/api/payment/momo",
  "/api/shipping/ghn-webhook",
];

function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>();
  for (const raw of env.corsOrigin.split(",")) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    try {
      origins.add(new URL(trimmed).origin);
    } catch {
      // Ignore malformed CORS_ORIGIN entries
    }
  }
  return origins;
}

function parseOriginHeader(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    return parsed.origin === "null" ? null : parsed.origin;
  } catch {
    return null;
  }
}

/**
 * Verifies Origin (or Referer fallback) on cookie-authenticated mutating requests.
 * Non-cookie API requests (e.g. Bearer token or guest endpoints) pass through.
 */
export function csrfOriginMiddleware(req: Request, _res: Response, next: NextFunction) {
  if (!MUTATING_METHODS.has(req.method.toUpperCase())) {
    return next();
  }

  const pathname = (req.originalUrl || req.url || "").split("?")[0];
  if (CSRF_EXEMPT_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return next();
  }

  const cookieHeader = req.headers.cookie ?? "";
  const usesCookieAuth =
    cookieHeader.includes("access_token") || cookieHeader.includes("refresh_token");
  if (!usesCookieAuth) {
    return next();
  }

  const rawOrigin = typeof req.headers.origin === "string" ? req.headers.origin : undefined;
  const rawReferer = typeof req.headers.referer === "string" ? req.headers.referer : undefined;
  const requestOrigin = rawOrigin !== undefined
    ? parseOriginHeader(rawOrigin)
    : parseOriginHeader(rawReferer);

  const allowedOrigins = getAllowedOrigins();
  if (!requestOrigin || !allowedOrigins.has(requestOrigin)) {
    return next(new AppError("Forbidden - Invalid CSRF origin", 403));
  }

  return next();
}

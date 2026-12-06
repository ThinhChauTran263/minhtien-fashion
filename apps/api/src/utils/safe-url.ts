import { z } from "zod";
import { env } from "../config/env";

const TRUSTED_EXACT_HOSTS = new Set(["res.cloudinary.com", "images.unsplash.com"]);
const TRUSTED_SUFFIXES = [".amazonaws.com", ".cloudfront.net"];
const FORBIDDEN_SCHEMES = ["javascript:", "data:", "vbscript:", "file:", "blob:", "ftp:"];

function isPrivateOrLoopbackHost(rawHost: string): boolean {
  const host = rawHost.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host) return true;

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host === "::" ||
    host.startsWith("fe80:") ||
    host.startsWith("fc") ||
    host.startsWith("fd") ||
    host.startsWith("::ffff:")
  ) {
    return true;
  }

  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
  }

  return false;
}

function getCorsAllowedHosts(): Set<string> {
  const hosts = new Set<string>();
  for (const raw of env.corsOrigin.split(",")) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      const host = parsed.hostname.toLowerCase();
      if (!isPrivateOrLoopbackHost(host)) {
        hosts.add(host);
      }
    } catch {
      // Ignore malformed CORS_ORIGIN entries
    }
  }
  return hosts;
}

function isTrustedHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (isPrivateOrLoopbackHost(host)) return false;
  if (TRUSTED_EXACT_HOSTS.has(host)) return true;
  if (getCorsAllowedHosts().has(host)) return true;
  return TRUSTED_SUFFIXES.some((suffix) => host.endsWith(suffix) && host.length > suffix.length);
}

/**
 * Validates user-submitted image URLs against safe relative paths (/uploads/, /media/)
 * and an HTTPS allowlist, blocking XSS schemes and private/SSRF targets.
 */
export function isSafeImageUrl(rawUrl: string): boolean {
  if (typeof rawUrl !== "string") return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  if (/[\x00-\x1f\x7f\s]/.test(trimmed)) return false;

  const lower = trimmed.toLowerCase();
  if (FORBIDDEN_SCHEMES.some((scheme) => lower.startsWith(scheme))) {
    return false;
  }

  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//") || trimmed.includes("\\") || trimmed.includes("..")) {
      return false;
    }
    return trimmed.startsWith("/uploads/") || trimmed.startsWith("/media/");
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }

  if (parsed.protocol !== "https:") return false;
  if (parsed.username || parsed.password) return false;

  return isTrustedHostname(parsed.hostname);
}

export const safeImageUrlSchema = z
  .string()
  .refine(isSafeImageUrl, { message: "URL ảnh không hợp lệ hoặc không thuộc nguồn được phép" });

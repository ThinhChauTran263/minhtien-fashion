const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/;
const DANGEROUS_SCHEME_RE = /^(?:javascript|data|vbscript|file):/i;

/**
 * Validates that a redirect target is a safe relative internal path.
 * Rejects protocol-relative URLs (`//`), full origins (`http:`, `https:`),
 * `javascript:` / `data:` schemes, backslashes, and control characters.
 */
export function safeRedirectPath(
  raw: string | null | undefined,
  fallback = "/"
): string {
  if (typeof raw !== "string") return fallback;

  const trimmed = raw.trim();
  if (!trimmed || CONTROL_CHARS_RE.test(trimmed)) return fallback;

  let decoded = trimmed;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return fallback;
  }

  if (
    CONTROL_CHARS_RE.test(decoded) ||
    trimmed.includes("\\") ||
    decoded.includes("\\") ||
    trimmed.startsWith("//") ||
    decoded.startsWith("//") ||
    !trimmed.startsWith("/") ||
    !decoded.startsWith("/") ||
    DANGEROUS_SCHEME_RE.test(trimmed) ||
    DANGEROUS_SCHEME_RE.test(decoded) ||
    /^https?:/i.test(trimmed) ||
    /^https?:/i.test(decoded)
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (
      parsed.origin !== "http://localhost" ||
      !parsed.pathname.startsWith("/") ||
      parsed.pathname.startsWith("//")
    ) {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

/**
 * Validates and normalizes an external URL (`https:` or `http:`).
 * Rejects `javascript:`, `data:`, `vbscript:`, control characters, and malformed URLs.
 */
export function sanitizeExternalUrl(
  url: string | null | undefined,
  fallback = "#"
): string {
  if (typeof url !== "string") return fallback;

  const trimmed = url.trim();
  if (!trimmed || CONTROL_CHARS_RE.test(trimmed) || DANGEROUS_SCHEME_RE.test(trimmed)) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return fallback;
    }
    if (parsed.username || parsed.password) {
      return fallback;
    }
    return parsed.toString();
  } catch {
    return fallback;
  }
}

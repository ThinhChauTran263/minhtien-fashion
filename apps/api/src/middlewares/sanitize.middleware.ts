import { NextFunction, Request, Response } from "express";
import mongoSanitize from "express-mongo-sanitize";
import xss from "xss";

// F27: không sanitize destructive toàn cục.
// - KHÔNG đụng password/token/chữ ký (không trim, không strip).
// - Field rich-text blog (content/excerpt/description...) được giữ nguyên qua
//   allowlist theo route (xem RAW_BODY_PATHS); admin blog tự chịu trách nhiệm
//   nội dung + CSP ở frontend.
// - Các field còn lại chỉ trim (không strip HTML): XSS xử lý bằng
//   output-encoding ở frontend + CSP, không phá dữ liệu lúc input.
//
// Lưu ý: middleware chạy TRƯỚC route nên match theo path. Các field raw được
// giữ nguyên cả trim để tránh lệch chữ ký/format.
const RAW_BODY_PATHS: Array<{ prefix: string; fields: Set<string> }> = [
  {
    // Nội dung blog admin là rich-text hợp lệ — giữ nguyên HTML.
    prefix: "/api/admin/blog",
    fields: new Set(["content", "excerpt", "description", "metaDescription"]),
  },
];

// Field nhạy cảm: không trim/strip dưới mọi hình thức (F27).
const SENSITIVE_KEYS = new Set([
  "password",
  "newPassword",
  "currentPassword",
  "confirmPassword",
  "token",
  "refreshToken",
  "signature",
  "vnp_SecureHash",
  "signature_momo",
]);

function sanitizeValue(value: unknown, skipSanitize = false, stripHtml = false): unknown {
  if (typeof value === "string") {
    if (skipSanitize) return value;
    const trimmed = value.trim();
    return stripHtml
      ? xss(trimmed, { whiteList: {}, stripIgnoreTag: true, stripIgnoreTagBody: ["script", "style"] })
      : trimmed;
  }
  if (Array.isArray(value)) return value.map((v) => sanitizeValue(v, skipSanitize, stripHtml));
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      const childSkip = skipSanitize || SENSITIVE_KEYS.has(key);
      (value as Record<string, unknown>)[key] = childSkip
        ? child
        : sanitizeValue(child, false, stripHtml);
    }
  }
  return value;
}

function rawFieldsFor(path: string): Set<string> | null {
  for (const entry of RAW_BODY_PATHS) {
    if (path.startsWith(entry.prefix)) return entry.fields;
  }
  return null;
}

export const sanitizeMiddleware = [
  mongoSanitize({ replaceWith: "_" }),
  (req: Request, _res: Response, next: NextFunction) => {
    try {
      // Query/params: chỉ trim, không strip HTML (chữ ký gateway có thể chứa
      // ký tự đặc biệt — strip sẽ làm lệch verify).
      req.query = sanitizeValue(req.query) as any;
      req.params = sanitizeValue(req.params) as any;

      // Body: giữ nguyên field raw theo route, còn lại trim + strip XSS tags.
      const rawFields = rawFieldsFor(req.path);
      if (rawFields && req.body && typeof req.body === "object") {
        for (const [key, child] of Object.entries(req.body as Record<string, unknown>)) {
          if (rawFields.has(key) || SENSITIVE_KEYS.has(key)) continue;
          (req.body as Record<string, unknown>)[key] = sanitizeValue(child, false, true);
        }
      } else {
        req.body = sanitizeValue(req.body, false, true) as any;
      }
    } catch {
      // Sanitize không bao giờ được làm fail request — giữ body gốc.
    }
    next();
  },
];

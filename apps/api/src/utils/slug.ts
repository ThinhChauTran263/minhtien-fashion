import crypto from "crypto";
import { Prisma } from "@prisma/client";

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // Remove diacritics
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

/**
 * C4: order code entropy cao (6 bytes = 48-bit, base36 ~9-10 ký tự) để chống
 * brute-force enumerate qua payment/create và tracking. Giữ prefix MTF-.
 */
export function generateOrderCode(): string {
  const random = crypto.randomBytes(6).toString("base64url").toUpperCase();
  return `MTF-${random}`;
}

// F25: retry khi va chạm unique — chạy Ở VÒNG NGOÀI, không retry create
// trong một tx Postgres đã abort (tx lỗi là chết, retry bên trong vô nghĩa).
// Cách dùng: pre-generate code, create đơn, P2002 code → gen code mới + retry
// toàn bộ tx (tối đa 5 lần); hết → throw 400 đúng nghĩa thay vì 500.
export function isUniqueViolationOn(err: unknown, field: string): boolean {
  if ((err as { code?: string })?.code !== "P2002") return false;
  const target = (err as { meta?: { target?: string[] | string } })?.meta?.target;
  if (Array.isArray(target)) return target.includes(field);
  if (typeof target === "string") return target.includes(field);
  return false;
}

export function generateSku(
  category: string,
  color: string,
  size: string
): string {
  const cat = category.substring(0, 3).toUpperCase();
  const col = color.substring(0, 3).toUpperCase();
  const random = Math.floor(Math.random() * 999)
    .toString()
    .padStart(3, "0");
  return `${cat}-${col}-${size}-${random}`;
}

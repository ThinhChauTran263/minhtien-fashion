import { z } from "zod";
import { phoneSchema, quantitySchema } from "./common";

export const checkoutValidator = z.object({
  body: z.object({
    shippingName: z.string().min(2).max(100),
    shippingPhone: phoneSchema,
    shippingAddress: z.string().min(5).max(300),
    paymentMethod: z.enum(["COD", "VNPAY", "MOMO", "BANK_TRANSFER"]),
    note: z.string().max(500).optional(),
    addressId: z.string().min(1).optional(),
    addressType: z.enum(["HOME", "OFFICE"]).optional(),
    voucherCode: z.string().max(50).optional(),
    giftCardCode: z.string().max(50).optional(),
    pointsToUse: z.number().int().min(0).optional(),
    toDistrictId: z.number().int().optional(),
    toWardCode: z.string().optional(),
    items: z.array(z.object({ variantId: z.string().min(1), quantity: quantitySchema })).min(1),
  }),
});

export const orderCodeParamsValidator = z.object({ params: z.object({ code: z.string().min(3).max(50) }) });

// F26: 订单列表查询 — coerce page/limit（cap 100，防 NaN/负值/超大 limit →
// Prisma 500 或全表扫描），status 枚举校验，sort 白名单；非法值 → 400。
export const orderListQueryValidator = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: z
      .enum(["PENDING", "CONFIRMED", "PROCESSING", "SHIPPING", "DELIVERED", "CANCELLED", "RETURNED"])
      .optional(),
    sort: z.enum(["newest", "oldest"]).default("newest").optional(),
  }),
});

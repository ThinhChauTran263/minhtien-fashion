import crypto from "crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../middlewares/error.middleware";

type Tx = Prisma.TransactionClient;

// Prisma client trong repo dùng pattern check code thay vì instanceof
// (tránh phụ thuộc PrismaClientKnownRequestError export).
function isP2002(err: unknown): boolean {
  return (err as { code?: string })?.code === "P2002";
}

export const REFERRAL_CONFIG = {
  referrerReward: 50000,
  refereeReward: 30000,
  minOrderAmount: 200000,
  maxReferrals: 50,
};

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

async function ensureReferralCode(userId: string): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { referralCode: true },
  });
  if (user?.referralCode) return user.referralCode;

  const code = `MT${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  await prisma.user.update({ where: { id: userId }, data: { referralCode: code } });
  return code;
}

async function createReferralVoucherTx(
  tx: Tx,
  opts: {
    code: string;
    value: number;
    minOrder: number;
  }
) {
  const now = new Date();
  // F25: code đoán được (timestamp) + race check-then-create → retry khi P2002.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await tx.voucher.create({
        data: {
          code: opts.code,
          description: "Voucher từ chương trình giới thiệu",
          type: "FIXED",
          value: opts.value,
          minOrder: opts.minOrder,
          usageLimit: 1,
          perUserLimit: 1,
          startsAt: now,
          expiresAt: addDays(now, 30),
          isPublic: false,
          isActive: true,
        },
      });
    } catch (err) {
      if (attempt < 2 && isP2002(err)) {
        const ownerPrefix = opts.code.split("-")[1] ?? crypto.randomBytes(3).toString("hex");
        opts = {
          ...opts,
          code: referralVoucherCode(
            opts.code.startsWith("REFR") ? "REFR" : "REF",
            ownerPrefix
          ),
        };
        continue;
      }
      throw err;
    }
  }
  throw new AppError("Không thể tạo voucher, vui lòng thử lại", 500);
}

function referralVoucherCode(prefix: string, userId: string): string {
  // Use trailing 8 chars of userId (unique tail of cuid, avoiding shared timestamp prefix).
  return `${prefix}-${userId.slice(-8).toUpperCase()}-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
}

export const referralService = {
  getMyCode: ensureReferralCode,

  async applyCode(userId: string, referralCode: string) {
    // H10/F10: bọc tx — 2 request đồng thời cùng user không tạo 2 referral.
    // H10: chặn vượt maxReferrals trong cùng tx (đếm trước khi create).
    return prisma.$transaction(async (tx) => {
      const referrer = await tx.user.findUnique({ where: { referralCode } });
      if (!referrer) throw new AppError("Mã giới thiệu không hợp lệ", 400);
      if (referrer.id === userId) throw new AppError("Không thể tự giới thiệu", 400);

      const existing = await tx.referral.findUnique({ where: { refereeId: userId } });
      if (existing) throw new AppError("Bạn đã sử dụng mã giới thiệu rồi", 400);

      const usedCount = await tx.referral.count({ where: { referrerId: referrer.id } });
      if (usedCount >= REFERRAL_CONFIG.maxReferrals) {
        throw new AppError("Mã giới thiệu này đã đạt giới hạn lượt dùng", 400);
      }

      try {
        await tx.referral.create({
          data: { referrerId: referrer.id, refereeId: userId },
        });
      } catch (err) {
        // F25: race 2 request đồng thời → unique refereeId cứu, trả 400 rõ ràng thay vì 500.
        if (isP2002(err)) {
          throw new AppError("Bạn đã sử dụng mã giới thiệu rồi", 400);
        }
        throw err;
      }

      // Tặng voucher cho referee ngay
      await createReferralVoucherTx(tx, {
        code: referralVoucherCode("REF", userId),
        value: REFERRAL_CONFIG.refereeReward,
        minOrder: REFERRAL_CONFIG.minOrderAmount,
      });

      return { success: true, reward: REFERRAL_CONFIG.refereeReward };
    });
  },

  /**
   * Gọi SAU KHI đơn đầu tiên của referee DELIVERED (caller duy nhất:
   * PATCH /api/admin/orders/:id/status — xem F10). Tặng voucher cho referrer.
   *
   * H10/F10: tx + FOR UPDATE referral + check order.status == DELIVERED —
   * chặn double-reward khi retry worker + admin DELIVERED đồng thời,
   * chặn thưởng cho đơn chưa giao (fake DELIVERED qua C1 không ăn tiền).
   */
  async processReward(orderId: string, userId: string, orderTotal: number) {
    if (orderTotal < REFERRAL_CONFIG.minOrderAmount) return null;

    return prisma.$transaction(async (tx) => {
      const [locked] = await tx.$queryRaw<
        Array<{ id: string; referrerId: string; rewardGiven: boolean }>
      >`SELECT id, "referrerId", "rewardGiven" FROM "Referral" WHERE "refereeId" = ${userId} FOR UPDATE`;
      if (!locked || locked.rewardGiven) return null;

      // Chỉ thưởng khi đơn đã thanh toán (PAID) hoặc đã giao (DELIVERED).
      const order = await tx.order.findUnique({
        where: { id: orderId },
        select: { status: true, paymentStatus: true, userId: true },
      });
      if (
        !order ||
        order.userId !== userId ||
        (order.paymentStatus !== "PAID" && order.status !== "DELIVERED")
      ) {
        return null;
      }

      await createReferralVoucherTx(tx, {
        code: referralVoucherCode("REFR", locked.referrerId),
        value: REFERRAL_CONFIG.referrerReward,
        minOrder: REFERRAL_CONFIG.minOrderAmount,
      });

      await tx.referral.update({
        where: { id: locked.id },
        data: { rewardGiven: true, rewarded: true, refereeOrderId: orderId },
      });

      return { rewarded: true };
    });
  },

  async getStats(userId: string) {
    const referrals = await prisma.referral.findMany({
      where: { referrerId: userId },
      include: { referee: { select: { name: true, createdAt: true } } },
      orderBy: { createdAt: "desc" },
    });

    return {
      total: referrals.length,
      rewarded: referrals.filter((r) => r.rewardGiven).length,
      pending: referrals.filter((r) => !r.rewardGiven).length,
      items: referrals.map((r) => ({
        refereeName: r.referee.name,
        joinedAt: r.referee.createdAt,
        rewardGiven: r.rewardGiven,
      })),
    };
  },
};

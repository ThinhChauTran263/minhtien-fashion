import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import { prisma } from "../config/database";
import { redis } from "../config/redis";
import { hashPassword, comparePassword } from "../utils/hash";
import { generateTokenPair, verifyRefreshToken } from "../utils/jwt";
import { AppError } from "../middlewares/error.middleware";
import { emailQueueService } from "./email-queue.service";
import { env } from "../config/env";

interface RegisterInput {
  email: string;
  password: string;
  name: string;
  phone?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

const RESET_TTL = 60 * 60; // 1h
const RESET_PREFIX = "reset:";
const REFRESH_TTL = 7 * 24 * 60 * 60; // 7d, khớp JWT_REFRESH_EXPIRES_IN

// C2: session registry trên Redis — rotation + reuse detection.
//   refresh:{jti}      -> userId (refresh token còn hiệu lực)
//   rotated:{jti}      -> "1" (jti đã rotate, dùng lại = reuse => revoke toàn bộ)
//   userrefresh:{uid}  -> SET các jti của user (revoke hàng loạt)
//   sessver:{uid}      -> password/session version (C3: middleware check tv)
const refreshKey = (jti: string) => `refresh:${jti}`;
const rotatedKey = (jti: string) => `rotated:${jti}`;
const userRefreshKey = (userId: string) => `userrefresh:${userId}`;
const sessionVersionKey = (userId: string) => `sessver:${userId}`;

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

interface SessionUser {
  id: string;
  email: string;
  role: string;
}

async function getSessionVersion(userId: string): Promise<number> {
  const raw = await redis.get(sessionVersionKey(userId));
  return raw ? Number(raw) : 0;
}

async function registerRefreshToken(userId: string, jti: string): Promise<void> {
  const pipe = redis.pipeline();
  pipe.setex(refreshKey(jti), REFRESH_TTL, userId);
  pipe.sadd(userRefreshKey(userId), jti);
  pipe.expire(userRefreshKey(userId), REFRESH_TTL);
  await pipe.exec();
}

const googleClient = process.env.GOOGLE_CLIENT_ID
  ? new OAuth2Client(process.env.GOOGLE_CLIENT_ID)
  : null;

export const authService = {
  /**
   * C2/C3: cấp cặp token gắn liền session registry.
   * Route nào đã có user object (login/register/google/phone) gọi hàm này
   * thay vì generateTokenPair trực tiếp.
   */
  async issueSession(user: SessionUser) {
    const version = await getSessionVersion(user.id);
    const jti = crypto.randomUUID();
    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
      jti,
      tv: version,
    });
    await registerRefreshToken(user.id, jti);
    return tokens;
  },

  /**
   * C3: revoke toàn bộ session của user (đổi pass, reset pass, khoá/xoá user).
   * Tăng session version => access token cũ fail ngay tại middleware.
   */
  async revokeAllSessions(userId: string) {
    const jtis = await redis.smembers(userRefreshKey(userId));
    const pipe = redis.pipeline();
    for (const jti of jtis) {
      pipe.del(refreshKey(jti));
    }
    pipe.del(userRefreshKey(userId));
    pipe.incr(sessionVersionKey(userId));
    await pipe.exec();
  },

  /** C2: logout một session (xoá jti của refresh token hiện tại). */
  async logout(refreshToken?: string) {
    if (!refreshToken) return;
    try {
      const payload = verifyRefreshToken(refreshToken);
      if (!payload.jti) return;
      const pipe = redis.pipeline();
      pipe.del(refreshKey(payload.jti));
      pipe.srem(userRefreshKey(payload.userId), payload.jti);
      await pipe.exec();
    } catch {
      // Token hết hạn/sai chữ ký: coi như đã logout, không lỗi.
    }
  },

  /** C2: logout toàn bộ session của chính user (đổi pass mà không logout thiết bị khác). */
  async logoutAll(userId: string) {
    await this.revokeAllSessions(userId);
  },

  async register(input: RegisterInput) {
    // H6/M6: check trùng cả email lẫn phone trước create — tránh P2002 thành 500
    // và chống chiếm SĐT (đăng ký trước SĐT của người khác).
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { email: input.email },
          ...(input.phone ? [{ phone: input.phone }] : []),
        ],
      },
      select: { id: true },
    });
    if (existing) {
      throw new AppError("Email hoặc số điện thoại đã được sử dụng", 400);
    }

    const passwordHash = await hashPassword(input.password);
    // F25: race 2 register đồng thời qua được check-then-create → P2002 thành 400.
    let user;
    try {
      user = await prisma.user.create({
        data: {
          email: input.email,
          passwordHash,
          name: input.name,
          phone: input.phone,
        },
        select: { id: true, email: true, name: true, avatar: true, role: true },
      });
    } catch (err) {
      if ((err as { code?: string })?.code === "P2002") {
        throw new AppError("Email hoặc số điện thoại đã được sử dụng", 400);
      }
      throw err;
    }

    const tokens = await this.issueSession({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return { user, ...tokens };
  },

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });
    if (!user || !user.passwordHash) {
      throw new AppError("Email hoặc mật khẩu không đúng", 401);
    }

    if (user.deletedAt) {
      throw new AppError("Tài khoản không tồn tại", 401);
    }
    if (user.isLocked) {
      throw new AppError("Tài khoản đã bị khóa", 403);
    }

    const valid = await comparePassword(input.password, user.passwordHash);
    if (!valid) {
      throw new AppError("Email hoặc mật khẩu không đúng", 401);
    }

    const tokens = await this.issueSession({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        role: user.role,
      },
      ...tokens,
    };
  },

  /**
   * C2: refresh với rotation + reuse detection.
   * - jti còn hiệu lực: rotate (xoá jti cũ, cấp jti mới).
   * - jti đã rotate mà bị dùng lại: nghi đánh cắp => revoke toàn bộ session.
   */
  async refresh(refreshToken: string) {
    let payload: { userId: string; email: string; role: string; jti?: string; tv?: number };
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError("Refresh token không hợp lệ", 401);
    }

    // Token cấp trước khi có jti (legacy): từ chối, yêu cầu login lại.
    if (!payload.jti) {
      throw new AppError("Refresh token không hợp lệ", 401);
    }

    // Check Redis blacklist (token bị revoke khi admin khoá user)
    const isRevoked = await redis.get(`revoked:refresh:${payload.userId}`);
    if (isRevoked) {
      throw new AppError("Tài khoản đã bị khoá", 401);
    }

    const ownerId = await redis.get(refreshKey(payload.jti));
    if (!ownerId) {
      // jti không còn hiệu lực: reuse (đã rotate) hay token giả/xoá?
      const wasRotated = await redis.get(rotatedKey(payload.jti));
      if (wasRotated) {
        // Reuse detection: revoke toàn bộ session của nạn nhân.
        await this.revokeAllSessions(payload.userId);
        throw new AppError("Phiên đăng nhập đã bị thu hồi, vui lòng đăng nhập lại", 401);
      }
      throw new AppError("Refresh token không hợp lệ", 401);
    }
    if (ownerId !== payload.userId) {
      throw new AppError("Refresh token không hợp lệ", 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, role: true, deletedAt: true, isLocked: true },
    });
    if (!user || user.deletedAt) {
      await this.logout(refreshToken);
      throw new AppError("User không tồn tại", 401);
    }

    if (user.isLocked) {
      await this.logout(refreshToken);
      throw new AppError("Tài khoản đã bị khóa", 401);
    }

    // Rotate: vô hiệu jti cũ, cấp jti mới.
    const version = await getSessionVersion(user.id);
    const newJti = crypto.randomUUID();
    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
      jti: newJti,
      tv: version,
    });

    const pipe = redis.pipeline();
    pipe.del(refreshKey(payload.jti));
    pipe.setex(rotatedKey(payload.jti), REFRESH_TTL, "1");
    pipe.srem(userRefreshKey(user.id), payload.jti);
    pipe.setex(refreshKey(newJti), REFRESH_TTL, user.id);
    pipe.sadd(userRefreshKey(user.id), newJti);
    pipe.expire(userRefreshKey(user.id), REFRESH_TTL);
    await pipe.exec();

    return tokens;
  },

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        avatar: true,
        role: true,
        deletedAt: true,
        isLocked: true,
        createdAt: true,
      },
    });
    if (!user) {
      throw new AppError("User không tồn tại", 404);
    }
    if (user.deletedAt) {
      throw new AppError("User không tồn tại", 404);
    }
    if (user.isLocked) {
      throw new AppError("Tài khoản đã bị khóa", 403);
    }
    return user;
  },

  /**
   * Tạo token reset password và gửi email.
   * Luôn trả về thành công để tránh email enumeration.
   */
  async requestPasswordReset(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true },
    });

    // Không tiết lộ email tồn tại hay không
    if (!user) {
      return { sent: false };
    }

    const token = crypto.randomBytes(32).toString("hex");
    // H2: chỉ lưu SHA256(token) - Redis leak/backup lộ cũng không chiếm được link.
    const tokenHash = sha256Hex(token);
    await redis.setex(`${RESET_PREFIX}${tokenHash}`, RESET_TTL, user.id);

    const resetBase =
      process.env.RESET_PASSWORD_URL || `${env.frontendUrl}/dat-lai-mat-khau`;
    const resetLink = `${resetBase}?token=${token}`;

    // Gửi async không block response
    await emailQueueService.sendGeneric(
      user.email,
      "Minh Tien Fashion - Đặt lại mật khẩu",
      `Chào ${user.name}, click vào link sau để đặt lại mật khẩu: ${resetLink}`
    );

    return { sent: true };
  },

  /**
   * Verify token + đổi mật khẩu. Token chỉ dùng được 1 lần.
   */
  async resetPassword(token: string, newPassword: string) {
    if (!token) throw new AppError("Thiếu token", 400);
    if (newPassword.length < 6) {
      throw new AppError("Mật khẩu tối thiểu 6 ký tự", 400);
    }

    const key = `${RESET_PREFIX}${sha256Hex(token)}`;
    const userId = await redis.get(key);
    if (!userId) {
      throw new AppError("Token không hợp lệ hoặc đã hết hạn", 400);
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });
    if (!user) {
      await redis.del(key);
      throw new AppError("Token không hợp lệ hoặc đã hết hạn", 400);
    }

    const passwordHash = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    // Xoá token sau khi dùng (one-time use)
    await redis.del(key);

    // C3: reset password đá toàn bộ session cũ.
    await this.revokeAllSessions(userId);

    // H2: cảnh báo đổi mật khẩu cho chủ tài khoản.
    await emailQueueService.sendGeneric(
      user.email,
      "Minh Tien Fashion - Mật khẩu vừa được thay đổi",
      `Chào ${user.name}, mật khẩu tài khoản của bạn vừa được đặt lại. Nếu không phải bạn, hãy liên hệ hỗ trợ ngay.`
    );

    return { success: true };
  },

  /**
   * Login bằng Google ID token. Tạo user nếu chưa có.
   */
  async loginWithGoogle(idToken: string) {
    if (!googleClient) {
      throw new AppError("Google login chưa được cấu hình", 503);
    }
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload?.email) {
      throw new AppError("Không lấy được thông tin Google", 400);
    }

    let user = await prisma.user.findFirst({
      where: { OR: [{ googleId: payload.sub }, { email: payload.email }] },
    });

    // L5: chặn account bị khoá/xoá trước khi cấp token.
    if (user && (user.deletedAt || user.isLocked)) {
      throw new AppError("Tài khoản không khả dụng", 401);
    }

    // H1: chỉ auto-link/tạo account khi email đã verified tại Google.
    if (!payload.email_verified && (!user || !user.googleId)) {
      throw new AppError("Email Google chưa được xác minh", 403);
    }

    if (!user) {
      user = await prisma.user.create({
        data: {
          googleId: payload.sub,
          email: payload.email,
          name: payload.name ?? payload.email.split("@")[0],
          avatar: payload.picture,
          emailVerified: true,
        },
      });
    } else if (!user.googleId) {
      // Link account nếu user đã có email nhưng chưa link Google
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId: payload.sub, emailVerified: true, avatar: user.avatar ?? payload.picture ?? null },
      });
    }

    const tokens = await this.issueSession({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      },
      ...tokens,
    };
  },
};

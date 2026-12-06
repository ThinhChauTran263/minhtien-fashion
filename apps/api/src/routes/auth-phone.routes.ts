import { Router } from "express";
import { prisma } from "../config/database";
import { firebaseAuth, FIREBASE_ENABLED } from "../config/firebase";
import { AppError } from "../middlewares/error.middleware";
import { authService } from "../services/auth.service";
import { loginLimiter } from "../middlewares/rate-limit.middleware";
import { setAuthCookies } from "../utils/auth-cookies";

const router = Router();

/**
 * POST /api/auth/phone
 * Body: { idToken: string } — Firebase ID token từ client sau khi verify OTP
 *
 * Luồng:
 * 1. Client dùng Firebase JS SDK gửi OTP → user verify → nhận idToken
 * 2. Client gửi idToken lên backend
 * 3. Backend verify idToken qua Firebase Admin → lấy phone number
 * 4. Tìm hoặc tạo user → trả JWT
 */
router.post("/phone", loginLimiter, async (req, res, next) => {
  try {
    if (!FIREBASE_ENABLED || !firebaseAuth) {
      throw new AppError("Firebase chưa được cấu hình", 503);
    }

    const { idToken } = req.body;
    if (!idToken) {
      throw new AppError("Thiếu idToken", 400);
    }

    const decoded = await firebaseAuth.verifyIdToken(idToken);
    const phone = decoded.phone_number;
    if (!phone) {
      throw new AppError("Token không chứa số điện thoại", 400);
    }

    let user = await prisma.user.findFirst({
      where: { phone },
    });

    // F19/L4: chặn cả account bị khoá lẫn đã xoá — query trên đã bỏ deletedAt:null
    // để không cấp token cho account đã xoá mềm.
    if (user && (user.deletedAt || user.isLocked)) {
      throw new AppError("Tài khoản không khả dụng", 401);
    }

    // H6: account register bằng email @phone.local đang squat SĐT này — không cho vào bằng OTP.
    // (schema chưa có phoneVerified nên dùng heuristic: có passwordHash + email nội bộ.)
    if (user && user.passwordHash && user.email.endsWith("@phone.local")) {
      throw new AppError("Số điện thoại này đang được giữ bởi một tài khoản email. Vui lòng đăng nhập bằng mật khẩu.", 403);
    }

    if (!user) {
      // F25: 2 OTP-callback đồng thời cho cùng SĐT → P2002 thành 400 thay vì 500.
      try {
        user = await prisma.user.create({
          data: {
            phone,
            name: phone,
            email: `${phone.replace("+", "")}@phone.local`,
            emailVerified: false,
            role: "CUSTOMER",
          },
        });
      } catch (err) {
        if ((err as { code?: string })?.code === "P2002") {
          user = await prisma.user.findFirst({ where: { phone } });
          if (!user || user.deletedAt || user.isLocked) {
            throw new AppError("Tài khoản không khả dụng", 401);
          }
        } else {
          throw err;
        }
      }
    }

    // C2: cấp session qua issueSession (jti + sessver) thay vì generateTokenPair trực tiếp.
    const tokens = await authService.issueSession({ id: user.id, email: user.email, role: user.role });

    setAuthCookies(res, tokens);

    res.json({
      success: true,
      data: {
        user: { id: user.id, name: user.name, phone: user.phone, email: user.email, role: user.role },
      },
    });
  } catch (err: any) {
    if (err.code === "auth/id-token-expired") {
      return next(new AppError("Token đã hết hạn", 401));
    }
    if (err.code === "auth/argument-error" || err.code === "auth/id-token-revoked") {
      return next(new AppError("Token không hợp lệ", 401));
    }
    next(err);
  }
});

export { router as phoneAuthRoutes };

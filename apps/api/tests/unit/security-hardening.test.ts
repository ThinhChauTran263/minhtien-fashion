import { randomUUID } from "crypto";
import request from "supertest";
import { VoucherType } from "@prisma/client";
import { app } from "../../src/app";
import { prisma } from "../../src/config/database";
import { login, loginCookies } from "../helpers";
import { isSafeImageUrl } from "../../src/utils/safe-url";
import { giftCardService } from "../../src/services/giftcard.service";
import { referralService } from "../../src/services/referral.service";

describe("Security Hardening (CSRF, safe-url, H3, H10, M17)", () => {
  describe("CSRF Origin check", () => {
    it("blocks cookie-authenticated mutating requests with missing or untrusted Origin", async () => {
      const cookies = await loginCookies();

      const missingOrigin = await request(app)
        .patch("/api/users/profile")
        .set("Cookie", cookies)
        .send({ name: "CSRF Test" });
      expect(missingOrigin.status).toBe(403);

      const evilOrigin = await request(app)
        .patch("/api/users/profile")
        .set("Cookie", cookies)
        .set("Origin", "https://evil.example.com")
        .send({ name: "CSRF Test" });
      expect(evilOrigin.status).toBe(403);
    });

    it("allows cookie-authenticated mutating requests with allowed Origin or Referer", async () => {
      const cookies = await loginCookies();

      const withOrigin = await request(app)
        .patch("/api/users/profile")
        .set("Cookie", cookies)
        .set("Origin", "http://localhost:3000")
        .send({ name: "Allowed Origin" });
      expect(withOrigin.status).toBe(200);

      const withReferer = await request(app)
        .patch("/api/users/profile")
        .set("Cookie", cookies)
        .set("Referer", "http://localhost:3000/account")
        .send({ name: "Allowed Referer" });
      expect(withReferer.status).toBe(200);
    });

    it("allows safe GET requests with cookies and Bearer-token requests without Origin", async () => {
      const cookies = await loginCookies();
      const getMe = await request(app).get("/api/auth/me").set("Cookie", cookies);
      expect(getMe.status).toBe(200);

      const token = await login();
      const bearerPatch = await request(app)
        .patch("/api/users/profile")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Bearer User" });
      expect(bearerPatch.status).toBe(200);
    });

    it("skips CSRF origin check on payment IPN and GHN webhook routes", async () => {
      const cookies = await loginCookies();

      const momoIpn = await request(app)
        .post("/api/payment/momo/callback")
        .set("Cookie", cookies)
        .send({});
      expect(momoIpn.status).not.toBe(403);

      const ghnWebhook = await request(app)
        .post("/api/shipping/ghn-webhook")
        .set("Cookie", cookies)
        .send({});
      expect(ghnWebhook.status).not.toBe(403);
    });
  });

  describe("safe-url validation (M3)", () => {
    it("allows safe relative /uploads and /media paths and trusted HTTPS hosts", () => {
      expect(isSafeImageUrl("/uploads/review-1.png")).toBe(true);
      expect(isSafeImageUrl("/media/polo-navy.png")).toBe(true);
      expect(isSafeImageUrl("https://res.cloudinary.com/demo/image/upload/v1/polo.png")).toBe(true);
      expect(isSafeImageUrl("https://images.unsplash.com/photo-123456")).toBe(true);
      expect(isSafeImageUrl("https://mtf-bucket.s3.amazonaws.com/img.webp")).toBe(true);
      expect(isSafeImageUrl("https://d123abc.cloudfront.net/img.webp")).toBe(true);
    });

    it("rejects javascript:, data:, vbscript:, non-HTTPS, untrusted hosts, and SSRF targets", () => {
      const badUrls = [
        "javascript:alert(1)",
        "JAVASCRIPT:alert(1)",
        "data:image/png;base64,iVBORw0KGgo=",
        "vbscript:msgbox(1)",
        "http://res.cloudinary.com/demo/a.png",
        "https://evil.com/phish.png",
        "https://127.0.0.1/admin",
        "https://169.254.169.254/latest/meta-data",
        "https://10.0.0.1/internal.png",
        "https://192.168.1.10/internal.png",
        "https://[::1]/internal.png",
        "https://localhost/internal.png",
        "//evil.com/uploads/x.png",
        "/uploads/../etc/passwd",
      ];
      for (const url of badUrls) {
        expect(isSafeImageUrl(url)).toBe(false);
      }
    });

    it("rejects unsafe image URLs in reviews and returns routes", async () => {
      const token = await login();
      const product = await prisma.product.findFirstOrThrow();

      const badReview = await request(app)
        .post("/api/reviews")
        .set("Authorization", `Bearer ${token}`)
        .send({
          productId: product.id,
          rating: 5,
          content: "Great product review content",
          images: ["javascript:alert(1)"],
        });
      expect(badReview.status).toBe(400);

      const ssrfReturn = await request(app)
        .post("/api/returns")
        .set("Authorization", `Bearer ${token}`)
        .send({
          orderId: "ord-1",
          type: "RETURN",
          reason: "Size issue",
          images: ["https://169.254.169.254/latest/meta-data"],
          items: [{ orderItemId: "item-1", quantity: 1 }],
        });
      expect(ssrfReturn.status).toBe(400);
    });
  });

  describe("Voucher perUserLimit & referral ownership (H3)", () => {
    it("enforces perUserLimit across non-cancelled orders", async () => {
      const token = await login();
      const variant = await prisma.productVariant.findFirstOrThrow({ where: { stock: { gt: 2 } } });
      await prisma.productVariant.update({ where: { id: variant.id }, data: { stock: 10 } });

      const now = new Date();
      await prisma.voucher.create({
        data: {
          code: "ONCEONLY",
          type: VoucherType.FIXED,
          value: 10000,
          minOrder: 50000,
          usageLimit: 10,
          perUserLimit: 1,
          startsAt: new Date(now.getTime() - 60_000),
          expiresAt: new Date(now.getTime() + 86_400_000),
          isActive: true,
        },
      });

      const first = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${token}`)
        .set("x-idempotency-key", randomUUID())
        .send({
          shippingName: "Customer Test",
          shippingPhone: "0900000000",
          shippingAddress: "1 Test Street",
          paymentMethod: "COD",
          voucherCode: "ONCEONLY",
          items: [{ variantId: variant.id, quantity: 1 }],
        });
      expect(first.status).toBe(201);

      const second = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${token}`)
        .set("x-idempotency-key", randomUUID())
        .send({
          shippingName: "Customer Test",
          shippingPhone: "0900000000",
          shippingAddress: "1 Test Street",
          paymentMethod: "COD",
          voucherCode: "ONCEONLY",
          items: [{ variantId: variant.id, quantity: 1 }],
        });
      expect(second.status).toBe(400);
    });

    it("ensures REF-/REFR- referral vouchers belong to the current user", async () => {
      const token = await login();
      const customer = await prisma.user.findUniqueOrThrow({ where: { email: "customer.test@example.com" } });
      const admin = await prisma.user.findUniqueOrThrow({ where: { email: "admin.test@example.com" } });
      const variant = await prisma.productVariant.findFirstOrThrow({ where: { stock: { gt: 0 } } });
      await prisma.productVariant.update({ where: { id: variant.id }, data: { stock: 10 } });

      const now = new Date();
      const otherCode = `REF-${admin.id.slice(-8).toUpperCase()}-OTHER1`;
      const ownCode = `REF-${customer.id.slice(-8).toUpperCase()}-OWN001`;

      await prisma.voucher.createMany({
        data: [
          {
            code: otherCode,
            type: VoucherType.FIXED,
            value: 10000,
            minOrder: 50000,
            usageLimit: 1,
            perUserLimit: 1,
            startsAt: new Date(now.getTime() - 60_000),
            expiresAt: new Date(now.getTime() + 86_400_000),
            isActive: true,
          },
          {
            code: ownCode,
            type: VoucherType.FIXED,
            value: 10000,
            minOrder: 50000,
            usageLimit: 1,
            perUserLimit: 1,
            startsAt: new Date(now.getTime() - 60_000),
            expiresAt: new Date(now.getTime() + 86_400_000),
            isActive: true,
          },
        ],
      });

      const stolen = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${token}`)
        .set("x-idempotency-key", randomUUID())
        .send({
          shippingName: "Customer Test",
          shippingPhone: "0900000000",
          shippingAddress: "1 Test Street",
          paymentMethod: "COD",
          voucherCode: otherCode,
          items: [{ variantId: variant.id, quantity: 1 }],
        });
      expect(stolen.status).toBe(403);

      const own = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${token}`)
        .set("x-idempotency-key", randomUUID())
        .send({
          shippingName: "Customer Test",
          shippingPhone: "0900000000",
          shippingAddress: "1 Test Street",
          paymentMethod: "COD",
          voucherCode: ownCode,
          items: [{ variantId: variant.id, quantity: 1 }],
        });
      expect(own.status).toBe(201);
    });
  });

  describe("GiftCard admin cap & required note (M17)", () => {
    it("rejects amounts over 10,000,000 VND and missing note/reason", async () => {
      await expect(
        giftCardService.createAdmin({ amount: 10_000_001, internalNote: "Exceeds cap" })
      ).rejects.toThrow();

      await expect(
        giftCardService.createAdmin({ amount: 500_000, internalNote: "   " })
      ).rejects.toThrow();

      const adminToken = await login("admin.test@example.com", "admin123");

      const overCap = await request(app)
        .post("/api/admin/gift-cards")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ amount: 10_000_001, internalNote: "Too much" });
      expect(overCap.status).toBe(400);

      const missingNote = await request(app)
        .post("/api/admin/gift-cards")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ amount: 500_000 });
      expect(missingNote.status).toBe(400);

      const valid = await request(app)
        .post("/api/admin/gift-cards")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ amount: 500_000, internalNote: "CS compensation for delay" });
      expect(valid.status).toBe(201);
      expect(Number(valid.body.data.amount)).toBe(500_000);
    });
  });

  describe("Referral processReward (H10)", () => {
    it("rewards once atomically when qualifying order is PAID or DELIVERED", async () => {
      const referrer = await prisma.user.findUniqueOrThrow({ where: { email: "admin.test@example.com" } });
      const referee = await prisma.user.findUniqueOrThrow({ where: { email: "customer.test@example.com" } });
      await prisma.referral.create({
        data: { referrerId: referrer.id, refereeId: referee.id },
      });

      const order = await prisma.order.create({
        data: {
          code: "MTF-REF-TEST-1",
          userId: referee.id,
          shippingName: "Referee",
          shippingPhone: "0900000000",
          shippingAddress: "1 Test Street",
          subtotal: 300000,
          total: 300000,
          paymentMethod: "VNPAY",
          paymentStatus: "PAID",
          status: "CONFIRMED",
        },
      });

      const first = await referralService.processReward(order.id, referee.id, 300000);
      expect(first).toEqual({ rewarded: true });

      const second = await referralService.processReward(order.id, referee.id, 300000);
      expect(second).toBeNull();
    });
  });
});

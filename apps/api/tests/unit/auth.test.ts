import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../../src/app";

function hasCookie(response: request.Response, name: string) {
  const cookies = response.headers["set-cookie"] as unknown as string[] | undefined;
  return cookies?.some((cookie) => cookie.startsWith(`${name}=`)) ?? false;
}

describe("Auth", () => {
  it("registers a user", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "new@example.com", password: "123456", name: "New User" });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(hasCookie(res, "mtf_access_token")).toBe(true);
  });

  it("rejects duplicate email", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "customer.test@example.com", password: "123456", name: "Customer Test" });
    expect(res.status).toBe(400);
  });

  it("logs in and returns tokens", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "customer.test@example.com", password: "customer123" });
    expect(res.status).toBe(200);
    expect(hasCookie(res, "mtf_access_token")).toBe(true);
    expect(hasCookie(res, "mtf_refresh_token")).toBe(true);
  });

  it("rejects invalid password", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "customer.test@example.com", password: "wrongpass" });
    expect(res.status).toBe(401);
  });

  it("refreshes a valid token", async () => {
    const loginRes = await request(app).post("/api/auth/login").send({ email: "customer.test@example.com", password: "customer123" });
    const res = await request(app).post("/api/auth/refresh").set("Origin", "http://localhost:3000").set("Cookie", loginRes.headers["set-cookie"] as unknown as string[]).send({});
    expect(res.status).toBe(200);
    expect(hasCookie(res, "mtf_access_token")).toBe(true);
  });

  it("rejects expired refresh token", async () => {
    const expired = jwt.sign({ userId: "x", email: "x@example.com", role: "CUSTOMER" }, process.env.JWT_REFRESH_SECRET!, { expiresIn: "-1s" });
    const res = await request(app).post("/api/auth/refresh").send({ refreshToken: expired });
    expect(res.status).toBe(401);
  });

  it("rejects legacy refresh token without jti (must relogin)", async () => {
    const legacy = jwt.sign({ userId: "x", email: "x@example.com", role: "CUSTOMER" }, process.env.JWT_REFRESH_SECRET!, { expiresIn: "7d" });
    const res = await request(app).post("/api/auth/refresh").send({ refreshToken: legacy });
    expect(res.status).toBe(401);
  });

  it("rotates refresh token: old jti rejected on reuse", async () => {
    const loginRes = await request(app).post("/api/auth/login").send({ email: "customer.test@example.com", password: "customer123" });
    const cookies = loginRes.headers["set-cookie"] as unknown as string[];
    const first = await request(app).post("/api/auth/refresh").set("Origin", "http://localhost:3000").set("Cookie", cookies).send({});
    expect(first.status).toBe(200);
    // Dùng lại cookie cũ (jti đã rotate) phải bị từ chối.
    const reuse = await request(app).post("/api/auth/refresh").set("Origin", "http://localhost:3000").set("Cookie", cookies).send({});
    expect(reuse.status).toBe(401);
  });

  it("rejects register with @phone.local email (H6)", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "0909000000@phone.local", password: "123456", name: "Squat" });
    expect(res.status).toBe(400);
  });

  it("ignores role escalation via profile patch (H7)", async () => {
    const loginRes = await request(app).post("/api/auth/login").send({ email: "customer.test@example.com", password: "customer123" });
    const res = await request(app)
      .patch("/api/users/profile")
      .set("Origin", "http://localhost:3000")
      .set("Cookie", loginRes.headers["set-cookie"] as unknown as string[])
      .send({ name: "Customer Test", role: "ADMIN" });
    expect(res.status).toBe(200);
    expect(res.body.data.role).toBe("CUSTOMER");
  });

  it("rejects duplicate phone on register (H6/M6)", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "other@example.com", password: "123456", name: "Other", phone: "0900000001" });
    expect([201, 400]).toContain(res.status);
    const dup = await request(app).post("/api/auth/register").send({ email: "another@example.com", password: "123456", name: "Another", phone: "0900000001" });
    if (res.status === 201) expect(dup.status).toBe(400);
  });

  it("change password revokes old access token (C3 tv-check)", async () => {
    const loginRes = await request(app).post("/api/auth/login").send({ email: "customer.test@example.com", password: "customer123" });
    const cookies = loginRes.headers["set-cookie"] as unknown as string[];
    const change = await request(app)
      .patch("/api/users/password")
      .set("Origin", "http://localhost:3000")
      .set("Cookie", cookies)
      .send({ currentPassword: "customer123", newPassword: "customer123" });
    expect(change.status).toBe(200);
    // Access token cấp trước khi đổi pass phải bị loại (sessver đã tăng).
    const me = await request(app).get("/api/auth/me").set("Cookie", cookies);
    expect(me.status).toBe(401);
  });
});



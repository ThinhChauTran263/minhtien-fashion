-- H9: chặn cộng điểm trùng khi 2 request DELIVERED đồng thời (earnFromOrder bắt P2002)
-- H12: paymentRef unique để 1 giao dịch VNPay/MoMo không gán cho 2 đơn khác nhau
-- Chạy bằng `prisma migrate deploy` ở stage deploy (không chạy migrate dev ở local agent).

-- CreateIndex
CREATE UNIQUE INDEX "PointHistory_orderId_type_key" ON "PointHistory"("orderId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "Order_paymentRef_key" ON "Order"("paymentRef");

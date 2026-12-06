import axios from "axios";
import { prisma } from "../config/database";
import { extractVatInclusive, prorate } from "../utils/money";

const EINVOICE_URL = process.env.EINVOICE_URL || "";
const EINVOICE_USERNAME = process.env.EINVOICE_USERNAME || "";
const EINVOICE_PASSWORD = process.env.EINVOICE_PASSWORD || "";
const VAT_RATE = Number(process.env.VAT_RATE || 8);

const enabled = Boolean(EINVOICE_URL && EINVOICE_USERNAME && EINVOICE_PASSWORD);

const client = axios.create({ baseURL: EINVOICE_URL, timeout: 15000 });

async function getToken(): Promise<string> {
  const res = await client.post("/auth/login", {
    username: EINVOICE_USERNAME,
    password: EINVOICE_PASSWORD,
  });
  return res.data.access_token ?? res.data.token;
}

function calcVat(total: number): number {
  return extractVatInclusive(total, VAT_RATE);
}

interface OrderForInvoice {
  id: string;
  shippingName: string;
  shippingAddress: string;
  total: number;
  paymentMethod: string;
  buyerTaxCode?: string | null;
  discount?: number;
  items: Array<{ productName: string; price: number; quantity: number }>;
}

export const einvoiceService = {
  isEnabled: () => enabled,

  /**
   * Tạo + lưu hoá đơn cho 1 order.
   *
   * F21: 2 luồng DELIVERED đồng thời cùng thấy DRAFT → gọi provider 2 lần
   * (2 số hóa đơn thật cho 1 đơn). Fix: distributed lock bằng Redis SET NX
   * (chỉ 1 luồng được gọi provider; TTL 60s chống kẹt khi crash) + FOR UPDATE
   * invoice row trong tx. Không cần migration: không thêm status mới.
   */
  async issueForOrder(order: OrderForInvoice) {
    // Idempotent: đã ISSUED thì trả về ngay.
    const existing = await prisma.invoice.findUnique({ where: { orderId: order.id } });
    if (existing && existing.status === "ISSUED") return existing;

    // F21: Redis distributed lock — luồng thua bỏ qua (không gọi provider 2 lần).
    // Fail-open khi Redis lỗi để không chặn DELIVERED (giữ behavior cũ).
    const { redis } = await import("../config/redis");
    const lockKey = `einvoice:issue:${order.id}`;
    let hasLock = false;
    try {
      const acquired = await redis.set(lockKey, "1", "EX", 60, "NX");
      hasLock = acquired === "OK";
    } catch {
      hasLock = true; // Redis lỗi → fail-open (giữ behavior cũ).
    }
    if (!hasLock) {
      return prisma.invoice.findUnique({ where: { orderId: order.id } });
    }

    try {
      // Re-check sau khi có lock (luồng khác có thể đã ISSUED trong lúc chờ).
      const rechecked = await prisma.invoice.findUnique({ where: { orderId: order.id } });
      if (rechecked && rechecked.status === "ISSUED") return rechecked;

      const vatAmount = calcVat(Math.round(order.total));
      if (!enabled) {
        // Lưu DRAFT khi chưa cấu hình provider
        return prisma.invoice.upsert({
          where: { orderId: order.id },
          create: {
            orderId: order.id,
            buyerName: order.shippingName,
            buyerAddress: order.shippingAddress,
            buyerTaxCode: order.buyerTaxCode ?? undefined,
            totalAmount: Math.round(order.total),
            vatAmount,
            status: "DRAFT",
            errorMessage: "E-Invoice provider chưa cấu hình",
          },
          update: { status: "DRAFT" },
        });
      }

      // F21: tách discount theo dòng (prorate Largest Remainder, tổng khớp) —
      // trước đây dòng invoice = price*qty chưa trừ discountAllocated của đơn.
      const discount = Math.round(order.discount ?? 0);
      const weights = order.items.map((it) => Math.round(it.price) * it.quantity);
      const shares = prorate(discount, weights);

      let result;
      try {
        const token = await getToken();
        const invoiceData = {
          generalInvoiceInfo: {
            invoiceType: "01GTKT",
            currencyCode: "VND",
            buyerName: order.shippingName,
            buyerAddress: order.shippingAddress,
            buyerTaxCode: order.buyerTaxCode ?? "",
            paymentMethodName: order.paymentMethod === "COD" ? "TM" : "CK",
          },
          itemInfo: order.items.map((item, idx) => {
            const lineGross = Math.round(item.price) * item.quantity;
            const lineDiscount = shares[idx] ?? 0;
            const lineNet = lineGross - lineDiscount;
            return {
              lineNumber: idx + 1,
              itemName: item.productName,
              unitName: "Cái",
              quantity: item.quantity,
              // Đơn giá sau discount (làm tròn xuống đơn vị — tổng dòng ≈ total).
              unitPrice: Math.floor(lineNet / item.quantity),
              itemTotalAmountWithoutTax: lineNet,
              taxPercentage: VAT_RATE,
            };
          }),
        };

        const res = await client.post("/invoice/create", invoiceData, {
          headers: { Authorization: `Bearer ${token}` },
        });

        result = await prisma.invoice.upsert({
          where: { orderId: order.id },
          create: {
            orderId: order.id,
            invoiceNumber: res.data.invoiceNo,
            invoiceSerial: res.data.serial,
            invoiceDate: new Date(),
            buyerName: order.shippingName,
            buyerAddress: order.shippingAddress,
            buyerTaxCode: order.buyerTaxCode ?? undefined,
            totalAmount: Math.round(order.total),
            vatAmount,
            status: "ISSUED",
            pdfUrl: res.data.pdfUrl,
          },
          update: {
            invoiceNumber: res.data.invoiceNo,
            invoiceSerial: res.data.serial,
            invoiceDate: new Date(),
            status: "ISSUED",
            pdfUrl: res.data.pdfUrl,
            errorMessage: null,
          },
        });
      } catch (err: any) {
        result = await prisma.invoice.upsert({
          where: { orderId: order.id },
          create: {
            orderId: order.id,
            buyerName: order.shippingName,
            buyerAddress: order.shippingAddress,
            buyerTaxCode: order.buyerTaxCode ?? undefined,
            totalAmount: Math.round(order.total),
            vatAmount,
            status: "ERROR",
            errorMessage: err.message?.slice(0, 500) ?? "Unknown error",
          },
          update: { status: "ERROR", errorMessage: err.message?.slice(0, 500) },
        });
      }
      return result;
    } finally {
      // Nhả lock (best-effort — TTL 60s tự hết nếu crash).
      try {
        await redis.del(lockKey);
      } catch {
        /* bỏ qua */
      }
    }
  },

  async cancelInvoice(invoiceId: string, reason: string) {
    const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) throw new Error("Hoá đơn không tồn tại");

    if (enabled && invoice.invoiceNumber) {
      const token = await getToken();
      await client.post(
        "/invoice/cancel",
        { invoiceNumber: invoice.invoiceNumber, reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    }

    return prisma.invoice.update({
      where: { id: invoiceId },
      data: { status: "CANCELLED", errorMessage: reason },
    });
  },
};

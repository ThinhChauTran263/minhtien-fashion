import { prisma } from "../config/database";

interface DateRange {
  from: Date;
  to: Date;
}

export type RevenueGroupBy = "day" | "month" | "quarter" | "year";

// F32: group theo SQL date_trunc với múi giờ Asia/Ho_Chi_Minh duy nhất —
// trước đây day/month dùng toISOString (UTC) nhưng quarter dùng getFullYear/
// getMonth (giờ server) → đơn 1h sáng VN rơi vào 2 ngày khác nhau tùy groupBy.
// Gom nhóm trong DB nên không còn load toàn bộ đơn vào RAM.
const GROUP_TRUNC: Record<RevenueGroupBy, string> = {
  day: "day",
  month: "month",
  quarter: "quarter",
  year: "year",
};

export const reportService = {
  /** Doanh thu theo thời gian trong khoảng. */
  async getRevenueReport({ from, to }: DateRange, groupBy: RevenueGroupBy = "day") {
    const trunc = GROUP_TRUNC[groupBy] ?? GROUP_TRUNC.day;
    // Key format ngay trong SQL theo Asia/Ho_Chi_Minh — không phụ thuộc giờ
    // server Node (tránh lệch ngày khi server chạy UTC).
    // Quarter: EXTRACT year + quarter → "YYYY-Qn".
    const rows = await prisma.$queryRaw<Array<{ bucket: string; revenue: unknown; count: bigint }>>`
      SELECT CASE WHEN ${trunc} = 'quarter'
             THEN to_char(date_trunc('quarter', "createdAt" AT TIME ZONE 'Asia/Ho_Chi_Minh'), 'YYYY-') || 'Q' || EXTRACT(QUARTER FROM "createdAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::int
             ELSE to_char(date_trunc(${trunc}, "createdAt" AT TIME ZONE 'Asia/Ho_Chi_Minh'),
                    CASE WHEN ${trunc} = 'day' THEN 'YYYY-MM-DD'
                         WHEN ${trunc} = 'month' THEN 'YYYY-MM'
                         ELSE 'YYYY' END)
             END AS bucket,
             COALESCE(SUM("total"), 0) AS revenue,
             COUNT(*) AS count
      FROM "Order"
      WHERE "createdAt" >= ${from} AND "createdAt" <= ${to} AND "paymentStatus" = 'PAID'
      GROUP BY bucket
      ORDER BY bucket ASC
    `;

    return rows.map((r) => ({
      date: r.bucket,
      revenue: Number(r.revenue ?? 0),
      count: Number(r.count),
    }));
  },

  /** Tổng quan: doanh thu, đơn, khách, AOV. */
  async getSummary({ from, to }: DateRange) {
    const [paidOrders, allOrders, customerCount] = await Promise.all([
      prisma.order.aggregate({
        where: { createdAt: { gte: from, lte: to }, paymentStatus: "PAID" },
        _sum: { total: true },
        _count: { id: true },
      }),
      prisma.order.count({ where: { createdAt: { gte: from, lte: to } } }),
      prisma.user.count({
        where: { createdAt: { gte: from, lte: to }, role: "CUSTOMER" },
      }),
    ]);

    const revenue = Number(paidOrders._sum.total ?? 0);
    const paidCount = paidOrders._count.id;
    const aov = paidCount > 0 ? revenue / paidCount : 0;

    return {
      revenue,
      paidCount,
      totalOrders: allOrders,
      newCustomers: customerCount,
      aov,
    };
  },

  /** Đơn hàng chi tiết để xuất Excel. */
  async getOrdersReport({
    from,
    to,
    status,
  }: DateRange & { status?: string }) {
    return prisma.order.findMany({
      where: {
        createdAt: { gte: from, lte: to },
        ...(status ? { status: status as any } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        items: { select: { productName: true, variantName: true, quantity: true } },
      },
    });
  },

  /** Sản phẩm bán chạy trong khoảng. */
  async getProductSalesReport({ from, to }: DateRange) {
    const items = await prisma.orderItem.groupBy({
      by: ["productSlug", "productName"],
      where: {
        order: {
          createdAt: { gte: from, lte: to },
          paymentStatus: "PAID",
        },
      },
      _sum: { quantity: true, subtotal: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 50,
    });

    return items.map((it) => ({
      slug: it.productSlug,
      name: it.productName,
      quantity: it._sum.quantity ?? 0,
      revenue: Number(it._sum.subtotal ?? 0),
    }));
  },
};

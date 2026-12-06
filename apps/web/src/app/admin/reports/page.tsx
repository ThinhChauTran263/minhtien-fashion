"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import { Download, TrendingUp, ShoppingBag, Users, DollarSign } from "lucide-react";
import { adminApi, api } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import { StatCard } from "@/components/admin/stat-card";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { Button, Skeleton } from "@/components/ui";

const ReportRevenueChart = dynamic(
  () => import("@/components/admin/report-charts").then((m) => m.ReportRevenueChart),
  { ssr: false, loading: () => <Skeleton className="h-[360px] w-full rounded-[2px]" /> }
);
const ReportTopProductsPie = dynamic(
  () => import("@/components/admin/report-charts").then((m) => m.ReportTopProductsPie),
  { ssr: false, loading: () => <Skeleton className="h-[300px] w-full rounded-[2px]" /> }
);

const PROJECT_START_YEAR = 2026;

function toIso(d: Date) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

type ViewMode = "7days" | "30days" | "month" | "quarter" | "year" | "allYears";

function fillChartData(
  rawData: Array<{ date: string; revenue: number; count: number }>,
  mode: ViewMode
): Array<{ label: string; revenue: number; count: number; quarter?: string }> {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const revenueMap = new Map(rawData.map((r) => [r.date, r]));

  if (mode === "7days" || mode === "30days" || mode === "month") {
    let startDate: Date;
    let endDate = now;
    if (mode === "7days") {
      startDate = new Date(Date.now() - 6 * 86400000);
    } else if (mode === "30days") {
      startDate = new Date(Date.now() - 29 * 86400000);
    } else {
      startDate = new Date(year, month, 1);
      endDate = new Date(year, month, daysInMonth(year, month));
    }

    const result: Array<{ label: string; revenue: number; count: number }> = [];
    const cursor = new Date(startDate);
    while (cursor <= endDate) {
      const key = toIso(cursor);
      const day = cursor.getDate();
      const m = cursor.getMonth() + 1;
      const entry = revenueMap.get(key);
      result.push({
        label: `${String(day).padStart(2, "0")}/${String(m).padStart(2, "0")}`,
        revenue: entry?.revenue ?? 0,
        count: entry?.count ?? 0,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    return result;
  }

  if (mode === "quarter") {
    const result: Array<{
      label: string;
      revenue: number;
      count: number;
      quarter: string;
    }> = [];
    for (let q = 0; q < 4; q++) {
      for (let m = 0; m < 3; m++) {
        const monthIdx = q * 3 + m;
        const key = `${year}-${String(monthIdx + 1).padStart(2, "0")}`;
        const entry = revenueMap.get(key);
        result.push({
          label: `T${monthIdx + 1}`,
          revenue: entry?.revenue ?? 0,
          count: entry?.count ?? 0,
          quarter: `Quý ${q + 1}`,
        });
      }
    }
    return result;
  }

  if (mode === "year") {
    const result: Array<{ label: string; revenue: number; count: number }> = [];
    for (let m = 0; m < 12; m++) {
      const key = `${year}-${String(m + 1).padStart(2, "0")}`;
      const entry = revenueMap.get(key);
      result.push({
        label: `T${m + 1}`,
        revenue: entry?.revenue ?? 0,
        count: entry?.count ?? 0,
      });
    }
    return result;
  }

  if (mode === "allYears") {
    const result: Array<{ label: string; revenue: number; count: number }> = [];
    for (let y = PROJECT_START_YEAR; y < PROJECT_START_YEAR + 10; y++) {
      const key = String(y);
      const entry = revenueMap.get(key);
      result.push({
        label: String(y),
        revenue: entry?.revenue ?? 0,
        count: entry?.count ?? 0,
      });
    }
    return result;
  }

  return [];
}

function getApiGroupBy(mode: ViewMode): "day" | "month" | "year" {
  switch (mode) {
    case "7days":
    case "30days":
    case "month":
      return "day";
    case "quarter":
    case "year":
      return "month";
    case "allYears":
      return "year";
  }
}

function getDateRange(mode: ViewMode): [string, string] {
  const now = new Date();
  const year = now.getFullYear();
  switch (mode) {
    case "7days":
      return [toIso(new Date(Date.now() - 6 * 86400000)), toIso(now)];
    case "30days":
      return [toIso(new Date(Date.now() - 29 * 86400000)), toIso(now)];
    case "month":
      return [
        toIso(new Date(year, now.getMonth(), 1)),
        toIso(new Date(year, now.getMonth(), daysInMonth(year, now.getMonth()))),
      ];
    case "quarter":
    case "year":
      return [`${year}-01-01`, `${year}-12-31`];
    case "allYears":
      return [`${PROJECT_START_YEAR}-01-01`, `${PROJECT_START_YEAR + 9}-12-31`];
  }
}

function getChartTitle(mode: ViewMode): string {
  switch (mode) {
    case "7days":
      return "Doanh thu 7 ngày qua";
    case "30days":
      return "Doanh thu 30 ngày qua";
    case "month":
      return "Doanh thu theo ngày (tháng này)";
    case "quarter":
      return "Doanh thu theo quý (năm nay)";
    case "year":
      return "Doanh thu theo tháng (năm nay)";
    case "allYears":
      return "Doanh thu hằng năm (2026 – 2035)";
  }
}

export default function AdminReportsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    summary: {
      revenue: number;
      paidCount: number;
      totalOrders: number;
      newCustomers: number;
      aov: number;
    };
    revenue: Array<{ date: string; revenue: number; count: number }>;
    topProducts: Array<{ name: string; quantity: number; revenue: number }>;
  } | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [from, to] = getDateRange(viewMode);
      const groupBy = getApiGroupBy(viewMode);
      const res = await adminApi.getReportSummary(from, to, groupBy);
      setData(res.data.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [viewMode]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const chartData = useMemo(() => {
    if (!data) return [];
    return fillChartData(data.revenue, viewMode);
  }, [data, viewMode]);

  const quarterLines =
    viewMode === "quarter"
      ? [3, 6, 9].map((i) => chartData[i]?.label).filter(Boolean)
      : [];

  const exportFile = async (type: "revenue" | "orders" | "products") => {
    try {
      const [from, to] = getDateRange(viewMode);
      const res = await api.get(`/admin/reports/${type}/export`, {
        params: { from, to },
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `bao-cao-${type}-${from}-${to}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("[Export]", err);
    }
  };

  const presets: Array<{ label: string; mode: ViewMode }> = [
    { label: "7 ngày qua", mode: "7days" },
    { label: "30 ngày qua", mode: "30days" },
    { label: "Tháng này", mode: "month" },
    { label: "Quý này", mode: "quarter" },
    { label: "Năm nay", mode: "year" },
    { label: "Hằng năm", mode: "allYears" },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="Revenue Intelligence"
        title="Báo cáo & Thống kê"
        subtitle="Phân tích doanh thu, giá trị đơn trung bình và tỷ trọng sản phẩm bán chạy."
      />

      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.mode}
            type="button"
            onClick={() => setViewMode(p.mode)}
            className={cn(
              "min-h-[40px] rounded-[2px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors",
              viewMode === p.mode
                ? "border-cta bg-cta font-semibold text-cta-fg"
                : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      {loading || !data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-28 rounded-[2px]" />
            ))}
          </div>
          <Skeleton className="h-96 rounded-[2px]" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Doanh thu"
              value={formatPrice(data.summary.revenue)}
              icon={DollarSign}
              tone="champagne"
            />
            <StatCard
              title="Đơn đã TT"
              value={data.summary.paidCount}
              icon={ShoppingBag}
              tone="emerald"
            />
            <StatCard
              title="Giá trị TB / đơn"
              value={formatPrice(Math.round(data.summary.aov))}
              icon={TrendingUp}
              tone="ice"
            />
            <StatCard
              title="Khách mới"
              value={data.summary.newCustomers}
              icon={Users}
              tone="amber"
            />
          </div>

          <div className="rounded-[2px] border border-line bg-surface p-6">
            <h2 className="mb-6 font-display text-xl font-medium text-fg">
              {getChartTitle(viewMode)}
            </h2>
            {chartData.length === 0 ? (
              <p className="py-12 text-center text-sm text-fg-muted">
                Chưa có dữ liệu doanh thu
              </p>
            ) : (
              <ReportRevenueChart
                chartData={chartData}
                viewMode={viewMode}
                quarterLines={quarterLines}
              />
            )}
            {viewMode === "quarter" && (
              <div className="mt-2 grid grid-cols-4 border-t border-line pt-3">
                {["Quý 1", "Quý 2", "Quý 3", "Quý 4"].map((q) => (
                  <p
                    key={q}
                    className="text-center font-mono text-xs font-semibold text-fg-secondary"
                  >
                    {q}
                  </p>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="min-w-0 rounded-[2px] border border-line bg-surface p-6 lg:col-span-1">
              <h2 className="mb-6 text-center font-display text-xl font-medium text-fg">
                Tỷ trọng doanh thu Top 5
              </h2>
              {data.topProducts.length === 0 ? (
                <p className="py-12 text-center text-sm text-fg-muted">Chưa có dữ liệu</p>
              ) : (
                <ReportTopProductsPie items={data.topProducts} />
              )}
            </div>

            <div className="min-w-0 overflow-hidden rounded-[2px] border border-line bg-surface lg:col-span-2">
              <div className="border-b border-line px-6 py-4">
                <h2 className="font-display text-xl font-medium text-fg">
                  Top 10 sản phẩm bán chạy
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line bg-elevated text-left font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                      <th className="px-6 py-3">#</th>
                      <th className="px-6 py-3">Tên sản phẩm</th>
                      <th className="px-6 py-3 text-right">Đã bán</th>
                      <th className="px-6 py-3 text-right">Doanh thu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {data.topProducts.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-fg-muted">
                          Chưa có dữ liệu
                        </td>
                      </tr>
                    ) : (
                      data.topProducts.map((p, i) => (
                        <tr key={p.name} className="hover:bg-tint">
                          <td className="px-6 py-3 font-mono text-fg-muted">{i + 1}</td>
                          <td
                            className="max-w-[220px] truncate px-6 py-3 font-medium text-fg"
                            title={p.name}
                          >
                            {p.name}
                          </td>
                          <td className="px-6 py-3 text-right font-mono font-medium tabular-nums text-fg-secondary">
                            {p.quantity}
                          </td>
                          <td className="px-6 py-3 text-right font-mono font-semibold tabular-nums text-success">
                            {formatPrice(p.revenue)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="button" onClick={() => exportFile("revenue")}>
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Xuất doanh thu</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => exportFile("orders")}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Xuất đơn hàng</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => exportFile("products")}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Xuất SP bán chạy</span>
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Package, ShoppingCart, Clock, DollarSign, ArrowRight } from "lucide-react";
import { adminApi } from "@/lib/api";
import { resolveProductImage } from "@/lib/catalog-media";
import { formatPrice } from "@/lib/utils";
import { StatCard } from "@/components/admin/stat-card";
import { DataTable, type Column } from "@/components/admin/data-table";
import { AdminPageHeader, StatusPill, orderStatusTone } from "@/components/admin/admin-ui";
import { Skeleton } from "@/components/ui";
import type { DashboardTrendPoint } from "@/components/admin/dashboard-charts";

const DashboardCharts = dynamic(
  () => import("@/components/admin/dashboard-charts").then((m) => m.DashboardCharts),
  {
    ssr: false,
    loading: () => (
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Skeleton className="h-[340px] rounded-[2px]" />
        <Skeleton className="h-[340px] rounded-[2px]" />
      </div>
    ),
  }
);

interface DashboardData {
  stats: {
    totalProducts: number;
    totalOrders: number;
    totalUsers: number;
    pendingOrders: number;
    revenue: number;
  };
  bestSellers: Array<{
    id: string;
    slug?: string;
    name: string;
    soldCount: number;
    thumbnail: string;
  }>;
  recentOrders: Array<{
    id: string;
    code: string;
    shippingName: string;
    total: number;
    status: string;
    createdAt: string;
  }>;
}

const statusLabels: Record<string, string> = {
  PENDING: "Chờ xử lý",
  CONFIRMED: "Đã xác nhận",
  PROCESSING: "Đang xử lý",
  SHIPPING: "Đang giao",
  DELIVERED: "Đã giao",
  CANCELLED: "Đã hủy",
};

function toIsoDate(d: Date) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [trend, setTrend] = useState<DashboardTrendPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const end = new Date();
        const start = new Date(Date.now() - 13 * 86400000);
        const [dashRes, reportRes] = await Promise.allSettled([
          adminApi.getDashboard(),
          adminApi.getReportSummary(toIsoDate(start), toIsoDate(end), "day"),
        ]);

        if (dashRes.status === "fulfilled") {
          setData(dashRes.value.data.data);
        } else {
          setError("Không thể tải dữ liệu dashboard");
        }

        if (reportRes.status === "fulfilled") {
          const rawRevenue: Array<{ date: string; revenue: number; count: number }> =
            reportRes.value.data.data?.revenue ?? [];
          const map = new Map(rawRevenue.map((r) => [r.date, r]));
          const filled: DashboardTrendPoint[] = [];
          const cursor = new Date(start);
          while (cursor <= end) {
            const key = toIsoDate(cursor);
            const entry = map.get(key);
            filled.push({
              label: `${String(cursor.getDate()).padStart(2, "0")}/${String(
                cursor.getMonth() + 1
              ).padStart(2, "0")}`,
              revenue: entry?.revenue ?? 0,
              count: entry?.count ?? 0,
            });
            cursor.setDate(cursor.getDate() + 1);
          }
          setTrend(filled);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-64 rounded-[2px]" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-[2px]" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Skeleton className="h-80 rounded-[2px]" />
          <Skeleton className="h-80 rounded-[2px]" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex h-64 items-center justify-center rounded-[2px] border border-error/30 bg-surface">
        <p className="text-sm text-error">{error || "Không có dữ liệu"}</p>
      </div>
    );
  }

  const orderColumns: Column<DashboardData["recentOrders"][0]>[] = [
    {
      key: "code",
      label: "Mã đơn",
      className: "whitespace-nowrap",
      render: (item) => (
        <span className="font-mono text-xs font-semibold text-bronze">
          {item.code}
        </span>
      ),
    },
    {
      key: "shippingName",
      label: "Khách hàng",
      render: (item) => (
        <span className="line-clamp-1 max-w-[130px] text-fg">{item.shippingName}</span>
      ),
    },
    {
      key: "total",
      label: "Tổng tiền",
      className: "whitespace-nowrap",
      render: (item) => (
        <span className="font-mono text-xs font-medium tabular-nums text-fg">
          {formatPrice(Number(item.total))}
        </span>
      ),
    },
    {
      key: "status",
      label: "Trạng thái",
      className: "whitespace-nowrap",
      render: (item) => (
        <StatusPill tone={orderStatusTone(item.status)}>
          {statusLabels[item.status] || item.status}
        </StatusPill>
      ),
    },
  ];

  const bestSellerColumns: Column<DashboardData["bestSellers"][0]>[] = [
    {
      key: "thumbnail",
      label: "Ảnh",
      className: "w-14",
      render: (item) => (
        <img
          src={resolveProductImage(item.thumbnail, item.slug || item.name)}
          alt={item.name}
          className="h-11 w-9 rounded-[2px] border border-line object-cover"
        />
      ),
    },
    {
      key: "name",
      label: "Tên sản phẩm",
      render: (item) => <span className="font-medium text-fg">{item.name}</span>,
    },
    {
      key: "soldCount",
      label: "Đã bán",
      className: "whitespace-nowrap text-right",
      render: (item) => (
        <span className="font-mono font-semibold tabular-nums text-fg">
          {item.soldCount}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="Executive Overview"
        title="Tổng quan vận hành"
        subtitle="Theo dõi hiệu suất doanh thu, đơn hàng và sản phẩm chủ lực theo thời gian thực."
        actions={
          <Link href="/admin/reports" className="btn-secondary px-4 py-2 text-xs">
            <span>Báo cáo chi tiết</span>
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Tổng sản phẩm"
          value={data.stats.totalProducts}
          icon={Package}
          tone="ice"
        />
        <StatCard
          title="Tổng đơn hàng"
          value={data.stats.totalOrders}
          icon={ShoppingCart}
          tone="emerald"
        />
        <StatCard
          title="Đơn chờ xử lý"
          value={data.stats.pendingOrders}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Doanh thu"
          value={formatPrice(data.stats.revenue)}
          icon={DollarSign}
          tone="champagne"
        />
      </div>

      {trend.length > 0 && <DashboardCharts trend={trend} />}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-medium text-fg">Đơn hàng gần đây</h2>
            <Link href="/admin/orders" className="text-xs text-bronze hover:underline">
              Xem tất cả
            </Link>
          </div>
          <DataTable columns={orderColumns} data={data.recentOrders.slice(0, 5)} />
        </div>

        <div className="min-w-0 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-medium text-fg">Sản phẩm bán chạy</h2>
            <Link href="/admin/products" className="text-xs text-bronze hover:underline">
              Xem tất cả
            </Link>
          </div>
          <DataTable columns={bestSellerColumns} data={data.bestSellers} />
        </div>
      </div>
    </div>
  );
}

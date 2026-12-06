"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useTheme } from "@/components/theme-provider";
import { formatPrice } from "@/lib/utils";

export interface DashboardTrendPoint {
  label: string;
  revenue: number;
  count: number;
}

export function DashboardCharts({ trend }: { trend: DashboardTrendPoint[] }) {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && theme === "dark";
  const primaryColor = isDark ? "#F7F5F0" : "#0A0A0B";
  const accentColor = isDark ? "#C5B392" : "#8C7853";
  const gridStroke = isDark ? "rgba(247,245,240,0.08)" : "rgba(10,10,11,0.08)";
  const tickColor = isDark ? "#8A867E" : "#706E6A";
  const tooltipStyle = {
    backgroundColor: isDark ? "#161619" : "#FFFFFF",
    border: isDark ? "1px solid rgba(247,245,240,0.16)" : "1px solid rgba(10,10,11,0.14)",
    borderRadius: "2px",
    color: isDark ? "#F7F5F0" : "#0A0A0B",
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <div className="min-w-0 rounded-[2px] border border-line bg-surface p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
              14-Day Telemetry
            </p>
            <h2 className="mt-0.5 font-display text-xl font-medium text-fg">
              Biểu đồ doanh thu
            </h2>
          </div>
        </div>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="maisonRevenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={accentColor} stopOpacity={0.32} />
                  <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: tickColor, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fill: tickColor, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) =>
                  v >= 1_000_000
                    ? `${(v / 1_000_000).toFixed(1)}M`
                    : v >= 1_000
                    ? `${(v / 1_000).toFixed(0)}K`
                    : String(v)
                }
              />
              <Tooltip
                formatter={(v: any) => [formatPrice(Number(v)), "Doanh thu"]}
                contentStyle={tooltipStyle}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke={accentColor}
                strokeWidth={2}
                fill="url(#maisonRevenueFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="min-w-0 rounded-[2px] border border-line bg-surface p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg-muted">
              Order Velocity
            </p>
            <h2 className="mt-0.5 font-display text-xl font-medium text-fg">
              Số đơn hàng theo ngày
            </h2>
          </div>
        </div>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: tickColor, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: tickColor, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                formatter={(v: any) => [String(v), "Đơn hàng"]}
                cursor={{ fill: isDark ? "rgba(247,245,240,0.05)" : "rgba(10,10,11,0.04)" }}
                contentStyle={tooltipStyle}
              />
              <Bar dataKey="count" fill={primaryColor} radius={[2, 2, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

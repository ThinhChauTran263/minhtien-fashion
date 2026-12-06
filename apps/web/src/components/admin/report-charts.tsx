"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { useTheme } from "@/components/theme-provider";
import { formatPrice } from "@/lib/utils";

export function ReportRevenueChart({
  chartData,
  viewMode,
  quarterLines,
}: {
  chartData: Array<{ label: string; revenue: number; count: number; quarter?: string }>;
  viewMode: "7days" | "30days" | "month" | "quarter" | "year" | "allYears";
  quarterLines: string[];
}) {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && theme === "dark";
  const barColor = isDark ? "#C5B392" : "#0A0A0B";
  const gridStroke = isDark ? "rgba(247,245,240,0.08)" : "rgba(10,10,11,0.08)";
  const tickColor = isDark ? "#8A867E" : "#706E6A";
  const refStroke = isDark ? "rgba(247,245,240,0.16)" : "rgba(10,10,11,0.16)";
  const tooltipStyle = {
    backgroundColor: isDark ? "#161619" : "#FFFFFF",
    border: isDark ? "1px solid rgba(247,245,240,0.16)" : "1px solid rgba(10,10,11,0.14)",
    borderRadius: "2px",
    color: isDark ? "#F7F5F0" : "#0A0A0B",
  };

  return (
    <div className="h-[360px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 10,
            right: 10,
            left: 10,
            bottom: viewMode === "quarter" ? 30 : 10,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: tickColor, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            dy={10}
            interval={viewMode === "30days" ? 2 : 0}
            angle={chartData.length > 15 ? -45 : 0}
            textAnchor={chartData.length > 15 ? "end" : "middle"}
          />
          <YAxis
            tick={{ fill: tickColor, fontSize: 11 }}
            tickFormatter={(v: number) => {
              if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)}B`;
              if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
              if (v >= 1_000) return `${(v / 1_000).toFixed(0)}K`;
              return String(v);
            }}
            tickLine={false}
            axisLine={false}
            dx={-10}
          />
          <Tooltip
            formatter={(v: any) => [formatPrice(Number(v)), "Doanh thu"]}
            cursor={{ fill: isDark ? "rgba(247,245,240,0.05)" : "rgba(10,10,11,0.04)" }}
            contentStyle={tooltipStyle}
          />
          {quarterLines.map((label) => (
            <ReferenceLine key={label} x={label} stroke={refStroke} strokeDasharray="4 4" />
          ))}
          <Bar
            dataKey="revenue"
            fill={barColor}
            radius={[2, 2, 0, 0]}
            maxBarSize={viewMode === "allYears" ? 60 : 40}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ReportTopProductsPie({
  items,
}: {
  items: Array<{ name: string; quantity: number; revenue: number }>;
}) {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && theme === "dark";
  const palette = isDark
    ? ["#F7F5F0", "#C5B392", "#8A867E", "#5C5852", "#3A3733"]
    : ["#0A0A0B", "#8C7853", "#444448", "#706E6A", "#B8B4AC"];
  const tooltipStyle = {
    backgroundColor: isDark ? "#161619" : "#FFFFFF",
    border: isDark ? "1px solid rgba(247,245,240,0.16)" : "1px solid rgba(10,10,11,0.14)",
    borderRadius: "2px",
    color: isDark ? "#F7F5F0" : "#0A0A0B",
  };
  const legendColor = isDark ? "#B8B4AC" : "#444448";
  const sliced = items.slice(0, 5);

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={sliced}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
            dataKey="revenue"
            nameKey="name"
          >
            {sliced.map((_, index) => (
              <Cell key={`cell-${index}`} fill={palette[index % palette.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => formatPrice(Number(value ?? 0))}
            contentStyle={tooltipStyle}
          />
          <Legend
            layout="horizontal"
            verticalAlign="bottom"
            align="center"
            wrapperStyle={{ fontSize: "11px", color: legendColor }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

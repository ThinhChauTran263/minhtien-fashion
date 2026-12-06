"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Ruler, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type SizeGuideRow = {
  chest: number | string;
  length: number | string;
  shoulder: number | string;
  weight: string;
  height: string;
};

export type SizeGuideData = Record<string, SizeGuideRow>;

const FALLBACK_GUIDE: SizeGuideData = {
  S: { chest: 96, length: 68, shoulder: 42, weight: "50-58kg", height: "160-165cm" },
  M: { chest: 100, length: 70, shoulder: 44, weight: "58-65kg", height: "165-170cm" },
  L: { chest: 104, length: 72, shoulder: 46, weight: "65-72kg", height: "170-175cm" },
  XL: { chest: 108, length: 74, shoulder: 48, weight: "72-80kg", height: "175-180cm" },
  XXL: { chest: 112, length: 76, shoulder: 50, weight: "80-90kg", height: "180-185cm" },
};

const SIZES = ["S", "M", "L", "XL", "XXL"] as const;

function recommendSize(
  heightCm: number,
  weightKg: number,
  fit: "slim" | "regular" | "relaxed"
): string {
  let index = 1;
  if (heightCm < 166 && weightKg < 58) index = 0;
  else if (heightCm < 172 && weightKg < 66) index = 1;
  else if (heightCm < 178 && weightKg < 74) index = 2;
  else if (heightCm < 183 && weightKg < 83) index = 3;
  else index = 4;

  if (weightKg >= 82) index = Math.max(index, 4);
  else if (weightKg >= 74) index = Math.max(index, 3);
  else if (weightKg >= 66) index = Math.max(index, 2);

  if (fit === "relaxed" && index < 4) index += 1;
  if (fit === "slim" && index > 0 && weightKg < 78) index -= 1;

  return SIZES[index] ?? "M";
}

function formatMeasurement(val: number | string | undefined, unit: "cm" | "in"): string {
  if (val === undefined || val === null || val === "") return "—";
  const num = Number(val);
  if (!Number.isFinite(num)) return String(val);
  if (unit === "cm") return `${num} cm`;
  return `${(num / 2.54).toFixed(1)} in`;
}

export function SizeGuideInteractive({
  data,
  isEn,
}: {
  data?: SizeGuideData | null;
  isEn: boolean;
}) {
  const guide = data && Object.keys(data).length > 0 ? data : FALLBACK_GUIDE;
  const availableSizes = SIZES.filter((s) => Boolean(guide[s]));

  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const [height, setHeight] = useState(172);
  const [weight, setWeight] = useState(66);
  const [fit, setFit] = useState<"slim" | "regular" | "relaxed">("regular");

  const recommended = useMemo(
    () => recommendSize(height, weight, fit),
    [height, weight, fit]
  );

  const columns = [
    { key: "chest" as const, label: isEn ? "Chest" : "Vòng ngực", numeric: true },
    { key: "length" as const, label: isEn ? "Length" : "Dài áo", numeric: true },
    { key: "shoulder" as const, label: isEn ? "Shoulder" : "Rộng vai", numeric: true },
    { key: "weight" as const, label: isEn ? "Weight" : "Cân nặng", numeric: false },
    { key: "height" as const, label: isEn ? "Height" : "Chiều cao", numeric: false },
  ];

  return (
    <div className="space-y-8">
      {/* Interactive Fit Recommender */}
      <section className="rounded-[2px] border border-line-strong bg-surface p-6 md:p-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-5">
            <div>
              <p className="overline-text flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {isEn ? "MAISON FIT CALCULATOR" : "TƯ VẤN SIZE TỰ ĐỘNG"}
              </p>
              <h2 className="mt-1 font-display text-2xl font-medium text-fg">
                {isEn ? "Find your tailored fit" : "Tìm kích cỡ chuẩn vóc dáng"}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <label className="block">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-fg-secondary">{isEn ? "Height" : "Chiều cao"}</span>
                  <span className="font-mono font-semibold tabular-nums text-fg">
                    {height} cm
                  </span>
                </div>
                <input
                  type="range"
                  min={155}
                  max={192}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-bronze"
                />
              </label>

              <label className="block">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-fg-secondary">{isEn ? "Weight" : "Cân nặng"}</span>
                  <span className="font-mono font-semibold tabular-nums text-fg">
                    {weight} kg
                  </span>
                </div>
                <input
                  type="range"
                  min={45}
                  max={98}
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-bronze"
                />
              </label>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-fg-secondary">
                {isEn ? "Preferred drape" : "Độ ôm mong muốn"}
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "slim", label: isEn ? "Tailored Slim" : "Ôm gọn (Slim)" },
                    { id: "regular", label: isEn ? "Maison Regular" : "Chuẩn phom (Regular)" },
                    { id: "relaxed", label: isEn ? "Relaxed Boxy" : "Thoải mái (Relaxed)" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFit(opt.id)}
                    className={cn(
                      "min-h-[44px] rounded-[2px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors",
                      fit === opt.id
                        ? "border-cta bg-cta font-semibold text-cta-fg"
                        : "border-line bg-canvas text-fg-secondary hover:border-line-strong hover:text-fg"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-[2px] border border-line-strong bg-elevated p-6 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-fg-muted">
              {isEn ? "RECOMMENDED SIZE" : "SIZE ĐỀ XUẤT"}
            </p>
            <p className="mt-2 font-display text-6xl font-medium text-fg">
              {recommended}
            </p>
            <p className="mt-2 font-mono text-xs tabular-nums text-fg-secondary">
              {guide[recommended]
                ? `${isEn ? "Chest" : "Ngực"} ${formatMeasurement(guide[recommended].chest, unit)} · ${isEn ? "Shoulder" : "Vai"} ${formatMeasurement(guide[recommended].shoulder, unit)}`
                : ""}
            </p>
            <Link href="/san-pham" className="btn-primary mt-5 w-full">
              {isEn ? `Shop Size ${recommended}` : `Mua ngay size ${recommended}`}
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Measurement Table */}
      <section className="overflow-hidden rounded-[2px] border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-elevated px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Ruler className="h-4 w-4 text-bronze" aria-hidden="true" />
            <h2 className="font-display text-xl font-medium text-fg">
              {isEn ? "Detailed Garment Chart" : "Bảng thông số chi tiết"}
            </h2>
          </div>

          <div
            className="inline-flex rounded-[2px] border border-line bg-canvas p-1"
            role="group"
            aria-label={isEn ? "Measurement unit" : "Đơn vị đo"}
          >
            {(["cm", "in"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={cn(
                  "min-h-[44px] rounded-[2px] px-4 font-mono text-xs font-semibold uppercase transition-colors",
                  unit === u
                    ? "bg-cta text-cta-fg"
                    : "text-fg-secondary hover:text-fg"
                )}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-elevated font-mono text-xs uppercase tracking-[0.14em] text-fg-muted">
              <tr>
                <th className="px-6 py-4 font-semibold">Size</th>
                {columns.map((c) => (
                  <th key={c.key} className="px-6 py-4 font-semibold">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {availableSizes.map((size) => {
                const isRec = size === recommended;
                return (
                  <tr
                    key={size}
                    className={cn(
                      "transition-colors",
                      isRec
                        ? "bg-bronze/10 text-fg"
                        : "text-fg-secondary hover:bg-tint"
                    )}
                  >
                    <td className="px-6 py-4 font-mono font-bold text-fg">
                      <span className="inline-flex items-center gap-2">
                        {size}
                        {isRec && (
                          <span className="rounded-[2px] bg-cta px-2 py-0.5 font-mono text-[10px] font-bold text-cta-fg">
                            {isEn ? "FIT" : "CHUẨN"}
                          </span>
                        )}
                      </span>
                    </td>
                    {columns.map((c) => (
                      <td
                        key={c.key}
                        className="px-6 py-4 font-mono tabular-nums"
                      >
                        {c.numeric
                          ? formatMeasurement(guide[size]?.[c.key], unit)
                          : guide[size]?.[c.key] ?? "—"}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

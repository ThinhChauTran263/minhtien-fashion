"use client";

import { useMemo, useState } from "react";
import { Check, Ruler, Sparkles } from "lucide-react";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { sizeGuideApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Modal } from "@/components/ui/modal";
import { getSizeGuideData, type SizeGuideData } from "./size-guide-table";

interface SmartFitRecommenderProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categoryId?: string | null;
  availableSizes?: string[];
  onSelectSize: (size: string) => void;
}

type FitPreference = "regular" | "relaxed";

const SIZE_ORDER = ["S", "M", "L", "XL", "XXL"] as const;

function recommendSize(height: number, weight: number, fit: FitPreference): string {
  let score = 0;
  if (weight < 58 && height < 166) score = 0;
  else if (weight < 66 && height < 172) score = 1;
  else if (weight < 74 && height < 178) score = 2;
  else if (weight < 84 && height < 184) score = 3;
  else score = 4;

  if (weight >= 84 || height >= 184) score = Math.max(score, 4);
  else if (weight >= 74 || height >= 178) score = Math.max(score, 3);
  else if (weight >= 66 || height >= 172) score = Math.max(score, 2);
  else if (weight >= 58 || height >= 166) score = Math.max(score, 1);

  if (fit === "relaxed" && score < SIZE_ORDER.length - 1) {
    score += 1;
  }

  return SIZE_ORDER[score] ?? "L";
}

export function SmartFitRecommender({
  open,
  onOpenChange,
  categoryId,
  availableSizes,
  onSelectSize,
}: SmartFitRecommenderProps) {
  const locale = useLocale();
  const [height, setHeight] = useState(172);
  const [weight, setWeight] = useState(66);
  const [fit, setFit] = useState<FitPreference>("regular");

  const { data } = useQuery({
    queryKey: ["size-guide", categoryId],
    queryFn: () => sizeGuideApi.get(categoryId).then((res) => res.data.data),
    enabled: open,
  });

  const guide = useMemo<SizeGuideData>(
    () => getSizeGuideData(data?.data) as SizeGuideData,
    [data]
  );

  const rawRecommended = useMemo(
    () => recommendSize(height, weight, fit),
    [height, weight, fit]
  );

  const recommended = useMemo(() => {
    if (!availableSizes || availableSizes.length === 0) return rawRecommended;
    if (availableSizes.includes(rawRecommended)) return rawRecommended;
    const targetIdx = SIZE_ORDER.indexOf(rawRecommended as (typeof SIZE_ORDER)[number]);
    let best = availableSizes[0];
    let bestDist = 99;
    for (const s of availableSizes) {
      const idx = SIZE_ORDER.indexOf(s as (typeof SIZE_ORDER)[number]);
      const dist = idx === -1 ? 10 : Math.abs(idx - targetIdx);
      if (dist < bestDist) {
        best = s;
        bestDist = dist;
      }
    }
    return best;
  }, [availableSizes, rawRecommended]);

  const specs = guide[recommended] ?? guide.L;

  const handleApply = () => {
    onSelectSize(recommended);
    onOpenChange(false);
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={locale === "en" ? "Smart Fit Recommender" : "Tư vấn size thông minh"}
      size="md"
    >
      <div className="space-y-5">
        <p className="text-sm text-fg-secondary">
          {locale === "en"
            ? "Adjust your height, weight, and silhouette preference to match Minh Tiến's Vietnamese menswear pattern."
            : "Điều chỉnh chiều cao, cân nặng và phom dáng mong muốn theo bảng số đo thực tế nam Việt."}
        </p>

        {/* Height */}
        <div className="rounded-[2px] border border-line bg-elevated p-4">
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="fit-height" className="text-sm font-medium text-fg">
              {locale === "en" ? "Height" : "Chiều cao"}
            </label>
            <span className="font-mono text-base font-semibold tabular-nums text-bronze">
              {height} cm
            </span>
          </div>
          <input
            id="fit-height"
            type="range"
            min={155}
            max={195}
            value={height}
            onChange={(e) => setHeight(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-[2px] bg-line accent-bronze"
          />
          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-fg-muted">
            <span>155 cm</span>
            <span>175 cm</span>
            <span>195 cm</span>
          </div>
        </div>

        {/* Weight */}
        <div className="rounded-[2px] border border-line bg-elevated p-4">
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="fit-weight" className="text-sm font-medium text-fg">
              {locale === "en" ? "Weight" : "Cân nặng"}
            </label>
            <span className="font-mono text-base font-semibold tabular-nums text-bronze">
              {weight} kg
            </span>
          </div>
          <input
            id="fit-weight"
            type="range"
            min={45}
            max={105}
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-[2px] bg-line accent-bronze"
          />
          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-fg-muted">
            <span>45 kg</span>
            <span>75 kg</span>
            <span>105 kg</span>
          </div>
        </div>

        {/* Fit preference */}
        <div>
          <p className="mb-2.5 font-mono text-xs uppercase tracking-wider text-fg-secondary">
            {locale === "en" ? "Fit Preference" : "Độ ôm mong muốn"}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                {
                  id: "regular",
                  title: "Regular Fit",
                  desc: locale === "en" ? "Clean tailored line" : "Gọn gàng chuẩn phom",
                },
                {
                  id: "relaxed",
                  title: "Relaxed Fit",
                  desc: locale === "en" ? "Roomier chest & drape" : "Thoải mái rộng nhẹ",
                },
              ] as const
            ).map((opt) => {
              const active = fit === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFit(opt.id)}
                  aria-pressed={active}
                  className={cn(
                    "min-h-[56px] rounded-[2px] border p-3 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.98]",
                    active
                      ? "border-cta bg-elevated text-fg"
                      : "border-line bg-surface text-fg-secondary hover:border-line-strong"
                  )}
                >
                  <p className="font-mono text-xs font-semibold text-bronze">{opt.title}</p>
                  <p className="mt-0.5 text-xs text-fg-secondary">{opt.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Result Telemetry */}
        <div className="rounded-[2px] border border-bronze/40 bg-elevated p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-bronze">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {locale === "en" ? "Recommended Size" : "Size đề xuất"}
              </p>
              <p className="mt-1 font-display text-4xl font-medium text-fg">
                Size {recommended}
              </p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-[2px] bg-cta font-mono text-xl font-bold text-cta-fg">
              {recommended}
            </div>
          </div>

          {specs && (
            <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-3 font-mono text-xs">
              <div>
                <dt className="text-fg-muted">{locale === "en" ? "Chest" : "Ngực"}</dt>
                <dd className="mt-0.5 tabular-nums text-fg">{specs.chest} cm</dd>
              </div>
              <div>
                <dt className="text-fg-muted">{locale === "en" ? "Shoulder" : "Vai"}</dt>
                <dd className="mt-0.5 tabular-nums text-fg">{specs.shoulder} cm</dd>
              </div>
              <div>
                <dt className="text-fg-muted">{locale === "en" ? "Length" : "Dài áo"}</dt>
                <dd className="mt-0.5 tabular-nums text-fg">{specs.length} cm</dd>
              </div>
            </dl>
          )}
        </div>

        <button type="button" onClick={handleApply} className="btn-primary w-full gap-2">
          <Check className="h-4 w-4" aria-hidden="true" />
          <span>
            {locale === "en" ? `Select size ${recommended}` : `Chọn size ${recommended}`}
          </span>
        </button>

        <p className="flex items-center justify-center gap-1.5 text-center font-mono text-[11px] text-fg-muted">
          <Ruler className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
          <span>
            {locale === "en"
              ? "Free size exchange within 7 days"
              : "Đổi size miễn phí trong 7 ngày"}
          </span>
        </p>
      </div>
    </Modal>
  );
}

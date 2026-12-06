"use client";

import { useLocale } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MonogramConfig } from "@/stores/cart-store";

export type { MonogramConfig };

export const MONOGRAM_FONTS: Array<{
  id: MonogramConfig["font"];
  label: string;
  previewClass: string;
}> = [
  {
    id: "serif",
    label: "Couture Serif",
    previewClass: "font-display italic tracking-[0.06em]",
  },
  {
    id: "classic",
    label: "Maison Classic",
    previewClass: "font-display uppercase tracking-[0.22em]",
  },
  {
    id: "mono",
    label: "Atelier Mono",
    previewClass: "font-mono uppercase tracking-[0.24em]",
  },
];

export const MONOGRAM_THREADS: Array<{
  nameVi: string;
  nameEn: string;
  hex: string;
}> = [
  { nameVi: "Đồng Cổ", nameEn: "Antique Bronze", hex: "#8C7853" },
  { nameVi: "Trắng Ngà", nameEn: "Limestone Ivory", hex: "#F7F5F0" },
  { nameVi: "Xanh Đêm", nameEn: "Midnight Navy", hex: "#1F3152" },
  { nameVi: "Đen Tuyền", nameEn: "Velvet Noir", hex: "#0A0A0B" },
  { nameVi: "Đỏ Rượu", nameEn: "Bordeaux", hex: "#6B1D24" },
];

export const MONOGRAM_PLACEMENTS: Array<{
  id: MonogramConfig["placement"];
  labelVi: string;
  labelEn: string;
  coordsClass: string;
}> = [
  {
    id: "chest",
    labelVi: "Ngực trái",
    labelEn: "Left Chest",
    coordsClass: "left-[56%] top-[34%]",
  },
  {
    id: "cuff",
    labelVi: "Cổ tay áo",
    labelEn: "Left Cuff",
    coordsClass: "left-[71%] top-[59%]",
  },
  {
    id: "collar",
    labelVi: "Gáy cổ",
    labelEn: "Inner Collar",
    coordsClass: "left-[50%] top-[19%]",
  },
];

export function sanitizeMonogramText(raw: string): string {
  return raw
    .replace(/[^A-Za-zÀ-ỹ.\s]/g, "")
    .toUpperCase()
    .slice(0, 4);
}

export function getMonogramFontClass(font: MonogramConfig["font"]): string {
  return (
    MONOGRAM_FONTS.find((entry) => entry.id === font)?.previewClass ??
    MONOGRAM_FONTS[0].previewClass
  );
}

export function getMonogramPlacementLabel(
  placement: MonogramConfig["placement"],
  locale: string
): string {
  const match = MONOGRAM_PLACEMENTS.find((p) => p.id === placement);
  if (!match) return placement;
  return locale === "en" ? match.labelEn : match.labelVi;
}

interface AtelierMonogramStudioProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  value: MonogramConfig;
  onChange: (next: MonogramConfig) => void;
}

export function AtelierMonogramStudio({
  enabled,
  onToggle,
  value,
  onChange,
}: AtelierMonogramStudioProps) {
  const locale = useLocale();
  const reducedMotion = useReducedMotion();
  const hasText = value.text.trim().length > 0;

  return (
    <div className="mb-6 rounded-[2px] border border-line bg-elevated">
      <button
        type="button"
        data-testid="monogram-toggle"
        onClick={() => onToggle(!enabled)}
        aria-expanded={enabled}
        className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-tint"
      >
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-fg">
              {locale === "en"
                ? "Atelier Monogramming"
                : "Cá nhân hóa thêu tên Atelier"}
            </p>
            {enabled && hasText ? (
              <p className="mt-0.5 font-mono text-[11px] text-fg-secondary">
                &ldquo;{value.text.trim()}&rdquo; ·{" "}
                {getMonogramPlacementLabel(value.placement, locale)} · {value.colorName}
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-fg-muted">
                {locale === "en"
                  ? "Bespoke hand-stitched initials on garment"
                  : "Thêu chữ ký thủ công trực tiếp lên áo"}
              </p>
            )}
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-2">
          <span className="rounded-[2px] border border-bronze/40 bg-bronze/10 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-bronze">
            {locale === "en" ? "Complimentary" : "Miễn phí"}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex h-5 w-9 items-center rounded-full border p-0.5 transition-colors duration-200",
              enabled ? "border-cta bg-cta" : "border-line-strong bg-surface"
            )}
          >
            <span
              className={cn(
                "block h-3.5 w-3.5 rounded-full transition-transform duration-200",
                enabled ? "translate-x-4 bg-cta-fg" : "translate-x-0 bg-fg-muted"
              )}
            />
          </span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {enabled && (
          <motion.div
            key="monogram-panel"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-line"
          >
            <div className="space-y-4 p-4">
              {/* 1. Initials input */}
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="atelier-monogram-initials"
                    className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-secondary"
                  >
                    {locale === "en" ? "Initials (max 4 chars)" : "Chữ ký viết tắt (tối đa 4 ký tự)"}
                  </label>
                  <span className="font-mono text-[11px] tabular-nums text-fg-muted">
                    {value.text.length}/4
                  </span>
                </div>
                <input
                  id="atelier-monogram-initials"
                  data-testid="monogram-input"
                  type="text"
                  maxLength={4}
                  value={value.text}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      text: sanitizeMonogramText(e.target.value),
                    })
                  }
                  placeholder={locale === "en" ? "e.g. M.T" : "VD: M.T"}
                  className={cn(
                    "min-h-[44px] w-full rounded-[2px] border border-line bg-surface px-3.5 py-2 text-base text-fg placeholder:text-fg-muted focus:border-bronze focus:outline-none",
                    getMonogramFontClass(value.font)
                  )}
                />
                <p className="mt-1 font-mono text-[10px] text-fg-muted">
                  {locale === "en"
                    ? "Live embroidered preview updates directly on the 3D garment."
                    : "Xem trước chữ thêu hiển thị trực tiếp trên áo ở khung Studio."}
                </p>
              </div>

              {/* 2. Typography style */}
              <div>
                <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-fg-secondary">
                  {locale === "en" ? "Typography" : "Kiểu chữ thêu"}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {MONOGRAM_FONTS.map((font) => {
                    const active = value.font === font.id;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => onChange({ ...value, font: font.id })}
                        aria-pressed={active}
                        className={cn(
                          "flex min-h-[44px] cursor-pointer flex-col items-center justify-center rounded-[2px] border px-2 py-2 text-center transition-[background-color,border-color,color] duration-150",
                          active
                            ? "border-cta bg-cta text-cta-fg"
                            : "border-line bg-surface text-fg hover:border-line-strong"
                        )}
                      >
                        <span className={cn("text-sm leading-none", font.previewClass)}>
                          {value.text.trim() || "M.T"}
                        </span>
                        <span
                          className={cn(
                            "mt-1 font-mono text-[9px] uppercase tracking-wider",
                            active ? "text-cta-fg/80" : "text-fg-muted"
                          )}
                        >
                          {font.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Embroidery Thread Colors */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-secondary">
                    {locale === "en" ? "Thread Shade" : "Màu chỉ thêu"}
                  </span>
                  <span className="text-xs font-medium text-fg">{value.colorName}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {MONOGRAM_THREADS.map((thread) => {
                    const active = value.colorHex === thread.hex;
                    const label = locale === "en" ? thread.nameEn : thread.nameVi;
                    return (
                      <button
                        key={thread.hex}
                        type="button"
                        onClick={() =>
                          onChange({
                            ...value,
                            colorName: thread.nameVi,
                            colorHex: thread.hex,
                          })
                        }
                        aria-label={label}
                        aria-pressed={active}
                        className={cn(
                          "relative flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[2px] border transition-[border-color,transform] duration-150",
                          active
                            ? "border-cta ring-1 ring-bronze"
                            : "border-line bg-surface hover:border-line-strong"
                        )}
                      >
                        <span
                          className="h-6 w-6 rounded-full border border-line-strong shadow-sm"
                          style={{ backgroundColor: thread.hex }}
                        />
                        {active && (
                          <Check
                            className="pointer-events-none absolute right-1 top-1 h-2.5 w-2.5 text-bronze"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Placement on Garment */}
              <div>
                <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-fg-secondary">
                  {locale === "en" ? "Placement" : "Vị trí thêu"}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {MONOGRAM_PLACEMENTS.map((pos) => {
                    const active = value.placement === pos.id;
                    return (
                      <button
                        key={pos.id}
                        type="button"
                        onClick={() => onChange({ ...value, placement: pos.id })}
                        aria-pressed={active}
                        className={cn(
                          "min-h-[44px] cursor-pointer rounded-[2px] border px-2 py-2 font-mono text-[11px] font-medium transition-[background-color,border-color,color] duration-150",
                          active
                            ? "border-cta bg-cta text-cta-fg"
                            : "border-line bg-surface text-fg hover:border-line-strong"
                        )}
                      >
                        {locale === "en" ? pos.labelEn : pos.labelVi}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

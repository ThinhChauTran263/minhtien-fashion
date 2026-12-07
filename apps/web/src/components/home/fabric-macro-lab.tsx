"use client";

import { useState } from "react";
import { Layers, Wind, Scale } from "lucide-react";
import { useLocale } from "next-intl";
import { localizeFabricMacro } from "@/lib/catalog-i18n";
import { FABRIC_MACROS } from "@/lib/catalog-media";
import { cn } from "@/lib/utils";
import { FabricLoupe } from "@/components/product/fabric-loupe";

const TELEMETRY_METRICS: Record<
  string,
  { weaveDensity: number; breathability: number; structure: number; weaveLabel: string }
> = {
  pique: { weaveDensity: 86, breathability: 92, structure: 88, weaveLabel: "Honeycomb Mesh" },
  oxford: { weaveDensity: 90, breathability: 80, structure: 94, weaveLabel: "2-Ply Basketweave" },
  compact: { weaveDensity: 96, breathability: 78, structure: 95, weaveLabel: "Double Mercerized" },
  linen: { weaveDensity: 72, breathability: 98, structure: 74, weaveLabel: "European Slub" },
};

export interface FabricSpecimenDTO {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  gsm: string;
  specVi: string;
  specEn: string;
  descriptionVi: string;
  descriptionEn: string;
  weaveLabelVi: string;
  weaveLabelEn: string;
  image: string;
  weaveDensity: number;
  breathability: number;
  structure: number;
}

export function FabricMacroLab({ fabrics }: { fabrics?: FabricSpecimenDTO[] }) {
  const locale = useLocale();
  const isEn = locale === "en";

  const items: FabricSpecimenDTO[] =
    fabrics && fabrics.length > 0
      ? fabrics
      : FABRIC_MACROS.map((f) => {
          const m = TELEMETRY_METRICS[f.id] ?? TELEMETRY_METRICS.pique;
          const viLoc = localizeFabricMacro(f.id, { ...f, weaveLabel: m.weaveLabel }, "vi");
          const enLoc = localizeFabricMacro(f.id, { ...f, weaveLabel: m.weaveLabel }, "en");
          return {
            id: f.id,
            slug: f.id,
            nameVi: viLoc.name,
            nameEn: enLoc.name,
            gsm: f.gsm,
            specVi: viLoc.spec,
            specEn: enLoc.spec,
            descriptionVi: viLoc.description,
            descriptionEn: enLoc.description,
            weaveLabelVi: viLoc.weaveLabel,
            weaveLabelEn: enLoc.weaveLabel,
            image: f.image,
            weaveDensity: m.weaveDensity,
            breathability: m.breathability,
            structure: m.structure,
          };
        });

  const [selectedId, setSelectedId] = useState(items[0]?.id ?? "pique");

  const active = items.find((f) => f.id === selectedId) ?? items[0];
  const localizedActive = {
    name: isEn ? active.nameEn : active.nameVi,
    spec: isEn ? active.specEn : active.specVi,
    description: isEn ? active.descriptionEn : active.descriptionVi,
    weaveLabel: isEn ? active.weaveLabelEn : active.weaveLabelVi,
  };

  const bars = [
    {
      icon: Layers,
      label: isEn ? "Weave Density" : "Mật độ sợi dệt",
      value: active.weaveDensity,
    },
    {
      icon: Wind,
      label: isEn ? "Breathability" : "Độ thoáng khí",
      value: active.breathability,
    },
    {
      icon: Scale,
      label: isEn ? "Collar & Form Hold" : "Độ đứng phom",
      value: active.structure,
    },
  ];

  return (
    <section
      aria-labelledby="fabric-macro-lab-heading"
      className="border-b border-line bg-canvas py-12 text-fg md:py-16"
    >
      <div className="container-page">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <div>
            <p className="overline-text">
              {locale === "en"
                ? "Material Lab · 2.5× Optical"
                : "Phòng Lab Chất Liệu · Kính Lúp 2.5×"}
            </p>
            <h2
              id="fabric-macro-lab-heading"
              className="mt-2 font-display text-3xl font-normal text-fg md:text-5xl"
            >
              {locale === "en" ? "Textile Architecture" : "Phòng Lab Chất Liệu"}
            </h2>
          </div>
          <p className="max-w-md text-sm text-fg-secondary">
            {locale === "en"
              ? "Hover or drag across any macro weave below to inspect fiber density through our 2.5× optical loupe."
              : "Di chuột hoặc chạm kéo trên bề mặt vải để soi cận cảnh cấu trúc sợi dệt qua kính lúp quang học 2.5×."}
          </p>
        </div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          {/* Interactive 2.5x Optical Loupe Canvas */}
          <div>
            <FabricLoupe
              src={active.image}
              alt={localizedActive.name}
              enabled
              zoom={2.5}
              aspectClassName="aspect-[5/4] lg:aspect-[6/5]"
              sizes="(min-width: 1024px) 520px, 100vw"
            >
              <div className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2">
                <span className="rounded-[2px] border border-line bg-surface/90 px-3 py-1 font-mono text-xs font-semibold tabular-nums text-fg backdrop-blur-md">
                  {active.gsm}
                </span>
                <span className="rounded-[2px] border border-line bg-surface/90 px-3 py-1 font-mono text-[11px] text-fg-secondary backdrop-blur-md">
                  {localizedActive.weaveLabel}
                </span>
              </div>
            </FabricLoupe>
          </div>

          {/* Fabric Selector + Telemetry Bars */}
          <div className="space-y-6">
            <div
              role="tablist"
              aria-label={locale === "en" ? "Fabric specimens" : "Mẫu chất liệu"}
              className="grid grid-cols-2 gap-2.5"
            >
              {items.map((fabric, idx) => {
                const isSelected = fabric.id === active.id;
                const displayName = isEn ? fabric.nameEn : fabric.nameVi;
                return (
                  <button
                    key={fabric.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedId(fabric.id)}
                    className={cn(
                      "min-h-[68px] rounded-[2px] border p-3.5 text-left transition-[background-color,border-color,transform] duration-150 ease-out-ui active:scale-[0.98]",
                      isSelected
                        ? "border-cta bg-elevated"
                        : "border-line bg-surface hover:border-line-strong"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
                        0{idx + 1}
                      </span>
                      <span className="font-mono text-[11px] font-medium tabular-nums text-fg-secondary">
                        {fabric.gsm}
                      </span>
                    </div>
                    <p className="mt-1 font-display text-lg font-medium leading-tight text-fg">
                      {displayName}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Specimen Detail */}
            <div className="rounded-[2px] border border-line bg-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-2xl font-medium text-fg md:text-3xl">
                  {localizedActive.name}
                </h3>
                <span className="rounded-[2px] border border-bronze/40 bg-bronze/10 px-3 py-1 font-mono text-xs font-medium tabular-nums text-bronze">
                  {active.gsm}
                </span>
              </div>
              <p className="mt-2 font-mono text-xs text-fg-secondary">{localizedActive.spec}</p>
              <p className="mt-3 text-sm leading-relaxed text-fg-secondary">
                {localizedActive.description}
              </p>

              {/* Telemetry Bars */}
              <div className="mt-6 space-y-4 border-t border-line pt-5">
                {bars.map((bar) => {
                  const Icon = bar.icon;
                  return (
                    <div key={bar.label}>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-2 font-medium text-fg">
                          <Icon className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
                          {bar.label}
                        </span>
                        <span className="font-mono font-medium tabular-nums text-fg-secondary">
                          {bar.value}/100
                        </span>
                      </div>
                      <div className="h-1 w-full overflow-hidden rounded-[2px] bg-line">
                        <div
                          className="h-full bg-bronze transition-[width] duration-500 ease-editorial"
                          style={{ width: `${bar.value}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

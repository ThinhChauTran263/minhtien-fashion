"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Expand, Layers, Search, Sparkles } from "lucide-react";
import { useLocale } from "next-intl";
import { FABRIC_MACROS, resolveProductImage } from "@/lib/catalog-media";
import { cn } from "@/lib/utils";
import { TiltCard } from "@/components/motion/tilt-card";
import { Modal } from "@/components/ui/modal";
import {
  getMonogramFontClass,
  getMonogramPlacementLabel,
  MONOGRAM_PLACEMENTS,
  type MonogramConfig,
} from "./atelier-monogram-studio";
import { FabricLoupe } from "./fabric-loupe";

type StudioAngle = "studio" | "drape" | "macro";

interface Garment3DStageProps {
  productName: string;
  slug: string;
  images: string[];
  material?: string | null;
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  colorTransitioning?: boolean;
  badgeOverlay?: React.ReactNode;
  monogram?: MonogramConfig | null;
}

function matchMacroForProduct(slug: string, material?: string | null) {
  const haystack = `${slug} ${material ?? ""}`.toLowerCase();
  if (haystack.includes("linen") || haystack.includes("lanh")) {
    return FABRIC_MACROS.find((m) => m.id === "linen") ?? FABRIC_MACROS[0];
  }
  if (haystack.includes("oxford") || haystack.includes("so-mi")) {
    return FABRIC_MACROS.find((m) => m.id === "oxford") ?? FABRIC_MACROS[0];
  }
  if (
    haystack.includes("heavy") ||
    haystack.includes("thun") ||
    haystack.includes("compact") ||
    haystack.includes("terry")
  ) {
    return FABRIC_MACROS.find((m) => m.id === "compact") ?? FABRIC_MACROS[0];
  }
  return FABRIC_MACROS[0];
}

export function Garment3DStage({
  productName,
  slug,
  images,
  material,
  activeIndex,
  onActiveIndexChange,
  colorTransitioning = false,
  badgeOverlay,
  monogram,
}: Garment3DStageProps) {
  const locale = useLocale();
  const reducedMotion = useReducedMotion();
  const [angle, setAngle] = useState<StudioAngle>("studio");
  const [loupeEnabled, setLoupeEnabled] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const monogramText = monogram?.text.trim() ?? "";
  const monogramCoordsClass =
    MONOGRAM_PLACEMENTS.find((p) => p.id === monogram?.placement)?.coordsClass ??
    "left-[56%] top-[34%]";

  const macro = useMemo(() => matchMacroForProduct(slug, material), [slug, material]);
  const resolvedImages = useMemo(
    () => images.map((img) => resolveProductImage(img, slug)),
    [images, slug]
  );

  const primaryStudioSrc = resolvedImages[activeIndex] ?? resolvedImages[0];
  const drapeSrc = resolvedImages[1] ?? resolvedImages[0];

  const activeSrc =
    angle === "macro"
      ? macro.image
      : angle === "drape"
        ? drapeSrc
        : primaryStudioSrc;

  const angleTabs: Array<{ id: StudioAngle; label: string }> = [
    { id: "studio", label: "Studio" },
    { id: "drape", label: locale === "en" ? "Drape" : "Phom dáng" },
    { id: "macro", label: locale === "en" ? "Macro Fabric" : "Cận chất vải" },
  ];

  return (
    <div className="space-y-3.5">
      {/* Top Studio Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label={locale === "en" ? "Studio angles" : "Góc Studio"}
          className="inline-flex items-center gap-1 rounded-[2px] border border-line bg-elevated p-1"
        >
          {angleTabs.map((tab) => {
            const active = angle === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setAngle(tab.id);
                  if (tab.id === "macro") setLoupeEnabled(true);
                }}
                className={cn(
                  "min-h-[44px] rounded-[2px] px-3.5 font-mono text-[11px] font-medium uppercase tracking-wider transition-[background-color,color] duration-150 ease-out-ui",
                  active
                    ? "bg-cta font-semibold text-cta-fg"
                    : "text-fg-secondary hover:text-fg"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLoupeEnabled((v) => !v)}
            aria-pressed={loupeEnabled}
            className={cn(
              "inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border px-3.5 font-mono text-[11px] font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-95",
              loupeEnabled
                ? "border-cta bg-cta text-cta-fg"
                : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
            )}
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{loupeEnabled ? "2.5× On" : "2.5× Loupe"}</span>
          </button>

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={locale === "en" ? "Fullscreen zoom" : "Phóng to toàn màn hình"}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-surface text-fg-secondary transition-[border-color,color,transform] duration-150 active:scale-95 hover:border-line-strong hover:text-fg"
          >
            <Expand className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Interactive 3D Stage */}
      <TiltCard maxTilt={loupeEnabled ? 0 : 5} glare={!loupeEnabled}>
        <div
          className={cn(
            "relative transition-[opacity,filter] duration-200 ease-out-ui",
            colorTransitioning ? "opacity-75 blur-[2px]" : "opacity-100 blur-0"
          )}
        >
          <FabricLoupe
            src={activeSrc}
            alt={`${productName} — ${angle}`}
            enabled={loupeEnabled}
            zoom={2.5}
            aspectClassName="aspect-[3/4]"
            priority
            onImageClick={() => setLightboxOpen(true)}
          >
            {badgeOverlay}

            {/* Live Stitched Atelier Monogram Preview directly on garment */}
            <AnimatePresence>
              {monogram && monogramText.length > 0 && angle !== "macro" && (
                <motion.div
                  key={`monogram-${monogram.placement}-${monogram.font}-${monogram.colorHex}`}
                  data-testid="monogram-live-preview"
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    "pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 select-none",
                    monogramCoordsClass
                  )}
                >
                  <div
                    className="rounded-[2px] border border-dashed px-2.5 py-1 backdrop-blur-[1px]"
                    style={{
                      borderColor: `${monogram.colorHex}80`,
                      backgroundColor: "rgba(18, 17, 15, 0.28)",
                    }}
                  >
                    <span
                      className={cn(
                        "block text-center text-sm font-medium leading-none sm:text-base",
                        getMonogramFontClass(monogram.font)
                      )}
                      style={{
                        color: monogram.colorHex,
                        textShadow:
                          "0 1px 0 rgba(255,255,255,0.28), 0 -1px 2px rgba(0,0,0,0.55)",
                      }}
                    >
                      {monogramText}
                    </span>
                  </div>
                  <span className="mt-1 block text-center font-mono text-[8px] uppercase tracking-[0.2em] text-fg/80">
                    {getMonogramPlacementLabel(monogram.placement, locale)}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Ambient 3D Studio telemetry pill */}
            <div className="pointer-events-none absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-[2px] border border-line bg-surface/90 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-fg-secondary backdrop-blur-md">
              {angle === "macro" ? (
                <>
                  <Layers className="h-3 w-3 text-bronze" aria-hidden="true" />
                  <span>{macro.gsm}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3 w-3 text-bronze" aria-hidden="true" />
                  <span>Atelier Studio</span>
                </>
              )}
            </div>
          </FabricLoupe>
        </div>
      </TiltCard>

      {angle === "macro" && (
        <div className="rounded-[2px] border border-line bg-surface p-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-lg font-medium text-fg">{macro.name}</span>
            <span className="rounded-[2px] border border-bronze/40 bg-bronze/10 px-2 py-0.5 font-mono text-[11px] text-bronze">
              {macro.gsm}
            </span>
          </div>
          <p className="mt-1 font-mono text-[11px] text-fg-muted">{macro.spec}</p>
          <p className="mt-1.5 text-fg-secondary">{macro.description}</p>
        </div>
      )}

      {/* Thumbnail Strip */}
      {resolvedImages.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {resolvedImages.map((img, index) => {
            const isSelected = angle === "studio" && activeIndex === index;
            return (
              <button
                key={`${img}-${index}`}
                type="button"
                onClick={() => {
                  setAngle("studio");
                  onActiveIndexChange(index);
                }}
                aria-label={`${productName} ${index + 1}`}
                aria-pressed={isSelected}
                className={cn(
                  "relative aspect-[4/5] cursor-pointer overflow-hidden rounded-[2px] border bg-elevated transition-[opacity,border-color,transform] duration-150",
                  isSelected
                    ? "border-cta ring-1 ring-bronze"
                    : "border-line opacity-65 hover:opacity-100"
                )}
              >
                <Image
                  src={img}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 12vw, 22vw"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      <Modal
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        title={productName}
        size="xl"
      >
        <div className="relative mx-auto aspect-[3/4] max-h-[75vh] w-full max-w-xl overflow-hidden rounded-[2px] border border-line bg-elevated">
          <Image
            src={activeSrc}
            alt={productName}
            fill
            sizes="(min-width: 768px) 600px, 95vw"
            className="object-contain"
          />
        </div>
      </Modal>
    </div>
  );
}

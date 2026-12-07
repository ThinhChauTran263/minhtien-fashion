"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  RotateCw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";
import {
  playFabricLift,
  playHangerGlide,
  playHangerReturn,
  useAtelierAudio,
} from "@/lib/atelier-audio";
import {
  localizeColorName,
  localizeProductMaterial,
  localizeProductName,
} from "@/lib/catalog-i18n";
import {
  RACK_SHOWCASE_ITEMS,
  resolveProductImage,
  resolveRackCutout,
  type RackShowcaseItem,
  type TurntableAngle,
} from "@/lib/catalog-media";
import { cn, formatPrice } from "@/lib/utils";
import { trackAddToCart } from "@/lib/analytics";
import { useCartMutations } from "@/hooks/use-cart-mutations";
import { useAuthStore } from "@/stores/auth-store";
import {
  useCartStore,
  type LocalCartItem,
  type MonogramConfig,
} from "@/stores/cart-store";
import { useUiStore } from "@/stores/ui-store";
import { useTheme } from "@/components/theme-provider";
import type { ProductCardData } from "@/components/product/product-card";
import { getMonogramPlacementLabel } from "@/components/product/atelier-monogram-studio";
import { CompleteTheLookPanel } from "./complete-the-look-panel";
import { Garment360Spotlight } from "./garment-360-spotlight";
import { GarmentRackBackdrop } from "./garment-rack-backdrop";

export interface ShowcaseRackSlotDTO {
  id: string;
  order: number;
  lookCode: string;
  watermark: string;
  cutoutSrc?: string | null;
  angledCutoutSrc?: string | null;
  backAngledSrc?: string | null;
  turntableFrames?: Record<string, string> | null;
  fabricSpec?: string | null;
  fabricMacro?: string | null;
  product: ProductCardData;
}

interface AtelierGarmentRackProps {
  products: ProductCardData[];
  rackSlots?: ShowcaseRackSlotDTO[];
}

interface EnrichedRackItem extends RackShowcaseItem {
  product: ProductCardData;
  title: string;
  price: number;
  basePrice: number;
  hasSale: boolean;
  colors: string[];
  sizes: string[];
}

const FALLBACK_META: Record<
  string,
  { name: string; basePrice: number; salePrice: number | null; material: string; colors: string[] }
> = {
  "polo-premium-navy": {
    name: "Polo Premium Navy",
    basePrice: 389000,
    salePrice: 329000,
    material: "Honeycomb Cotton Piqué · 220 GSM",
    colors: ["Xanh Navy", "Đen", "Trắng"],
  },
  "polo-aircool-trang": {
    name: "Polo AirCool Trắng",
    basePrice: 359000,
    salePrice: null,
    material: "AirCool Piqué · 210 GSM",
    colors: ["Trắng", "Đen", "Xám Melange"],
  },
  "so-mi-oxford-xanh": {
    name: "Sơ Mi Oxford Xanh",
    basePrice: 499000,
    salePrice: 429000,
    material: "Combed Cotton Oxford · 175 GSM",
    colors: ["Xanh Navy", "Trắng", "Xám Melange"],
  },
  "so-mi-linen-be": {
    name: "Sơ Mi Linen Be",
    basePrice: 529000,
    salePrice: null,
    material: "Belgian Slub Linen · 165 GSM",
    colors: ["Be Cát", "Trắng", "Olive"],
  },
  "ao-thun-heavyweight-den": {
    name: "Áo Thun Heavyweight Đen",
    basePrice: 299000,
    salePrice: 249000,
    material: "Heavyweight Compact Jersey · 240 GSM",
    colors: ["Đen", "Trắng", "Xám Melange"],
  },
  "ao-thun-graphic-saigon": {
    name: "Áo Thun Graphic Saigon",
    basePrice: 319000,
    salePrice: 279000,
    material: "Atelier Print Cotton Jersey · 240 GSM",
    colors: ["Trắng Kem", "Đen"],
  },
  "sweatshirt-french-terry": {
    name: "Sweatshirt French Terry",
    basePrice: 449000,
    salePrice: 399000,
    material: "Loopback French Terry · 340 GSM",
    colors: ["Xám Than", "Đen", "Be Cát"],
  },
  "ao-khoac-bomber-olive": {
    name: "Áo Khoác Bomber Olive",
    basePrice: 799000,
    salePrice: 699000,
    material: "Structured Twill Atelier · 310 GSM",
    colors: ["Olive", "Đen", "Xanh Navy"],
  },
  "hoodie-zip-oversize": {
    name: "Hoodie Zip Oversize",
    basePrice: 629000,
    salePrice: 549000,
    material: "Brushed Heavyweight Fleece · 380 GSM",
    colors: ["Xám Than", "Đen"],
  },
};

const DEFAULT_SIZES = ["S", "M", "L", "XL"];

const HANGER_SPRING = {
  type: "spring" as const,
  stiffness: 255,
  damping: 28,
  mass: 0.9,
};

export function AtelierGarmentRack({ products, rackSlots }: AtelierGarmentRackProps) {
  const locale = useLocale();
  const tDetail = useTranslations("productDetail");
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const openCartDrawer = useUiStore((s) => s.openCartDrawer);
  const { addCartItem } = useCartMutations();
  const { enabled: audioEnabled, toggle: toggleAudio } = useAtelierAudio();

  const [mounted, setMounted] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [manualEngaged, setManualEngaged] = useState(false);
  const [browseFace, setBrowseFace] = useState<"front" | "back">("front");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [spotlightMode, setSpotlightMode] = useState<"detail" | "look">("detail");
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>("L");
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [monogramEnabled, setMonogramEnabled] = useState(false);
  const [monogramConfig, setMonogramConfig] = useState<MonogramConfig>({
    text: "",
    font: "serif",
    colorName: "Đồng Cổ",
    colorHex: "#8C7853",
    placement: "chest",
  });
  const [swaySignal, setSwaySignal] = useState<{
    index: number;
    dir: number;
    nonce: number;
    speedFactor: number;
    amp: number;
  }>({
    index: -1,
    dir: 0,
    nonce: 0,
    speedFactor: 0,
    amp: 2.2,
  });

  const railRef = useRef<HTMLDivElement>(null);
  const prevActiveRef = useRef(0);
  const lastPointerRef = useRef<{ x: number | null; t: number; accumDx: number }>({
    x: null,
    t: 0,
    accumDx: 0,
  });
  const latestSpeedRef = useRef(0);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    moved: boolean;
  }>({ active: false, pointerId: null, startX: 0, moved: false });

  // Whisper-minimal cursor directional badge GPU motion values
  const badgeX = useMotionValue(0);
  const badgeY = useMotionValue(0);
  const badgeTransform = useMotionTemplate`translate3d(${badgeX}px, ${badgeY}px, 0)`;

  const hasInitializedViewportRef = useRef(false);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      setIsDesktop(mq.matches);
      if (!hasInitializedViewportRef.current) {
        hasInitializedViewportRef.current = true;
        // On < lg touch viewports, center index 1 so both +/-1 angled neighbors peek
        if (!mq.matches) {
          prevActiveRef.current = 1;
          setActiveIndex(1);
        }
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const isDark = mounted && theme === "dark";
  const isEngaged =
    hoveredIndex !== null || manualEngaged || selectedIndex !== null;

  const rackItems: EnrichedRackItem[] = useMemo(() => {
    const defaultPalette = RACK_SHOWCASE_ITEMS[0];
    const sourceDefs: Array<{ def: RackShowcaseItem; dbProduct?: ProductCardData }> =
      rackSlots && rackSlots.length > 0
        ? rackSlots.slice(0, 9).map((slot, idx) => {
            const matchedStatic = RACK_SHOWCASE_ITEMS.find(
              (s) => s.slug === slot.product.slug
            );
            const fallbackThumb = resolveProductImage(
              slot.product.thumbnail,
              slot.product.slug
            );
            const cutout =
              slot.cutoutSrc ||
              matchedStatic?.cutoutSrc ||
              fallbackThumb;
            const angled =
              slot.angledCutoutSrc ||
              matchedStatic?.angledCutoutSrc ||
              cutout;
            const backAngled =
              slot.backAngledSrc ||
              matchedStatic?.backAngledSrc ||
              angled;
            const rawFrames = slot.turntableFrames;
            const turntableFrames: Record<TurntableAngle, string> =
              matchedStatic?.turntableFrames ?? {
                0: cutout,
                45: angled,
                90: angled,
                135: backAngled,
                180: backAngled,
                225: backAngled,
                270: angled,
                315: angled,
              };
            if (rawFrames && typeof rawFrames === "object") {
              for (const a of [0, 45, 90, 135, 180, 225, 270, 315] as const) {
                if (rawFrames[String(a)]) {
                  turntableFrames[a] = rawFrames[String(a)];
                }
              }
            }
            const paletteRef =
              matchedStatic ??
              RACK_SHOWCASE_ITEMS[idx % RACK_SHOWCASE_ITEMS.length] ??
              defaultPalette;
            return {
              dbProduct: slot.product,
              def: {
                slug: slot.product.slug,
                lookCode: slot.lookCode || `N°0${idx + 1}`,
                watermark: slot.watermark || slot.product.name.slice(0, 10).toUpperCase(),
                cutoutSrc: cutout,
                angledCutoutSrc: angled,
                backAngledSrc: backAngled,
                turntableFrames,
                fabricSpec:
                  slot.fabricSpec ||
                  slot.product.material ||
                  matchedStatic?.fabricSpec ||
                  "Atelier Cotton",
                fabricMacro:
                  slot.fabricMacro ||
                  matchedStatic?.fabricMacro ||
                  "/media/fabric-pique.png",
                lightAtmosphere: paletteRef.lightAtmosphere,
                darkAtmosphere: paletteRef.darkAtmosphere,
              },
            };
          })
        : RACK_SHOWCASE_ITEMS.map((def) => ({ def }));

    return sourceDefs.map(({ def, dbProduct }) => {
      const live = dbProduct ?? products.find((p) => p.slug === def.slug);
      const fb = FALLBACK_META[def.slug];
      const basePrice = Number(live?.basePrice ?? live?.price ?? fb?.basePrice ?? 399000);
      const saleRaw = live ? live.salePrice : fb?.salePrice;
      const salePrice =
        saleRaw === null || saleRaw === undefined ? null : Number(saleRaw);
      const hasSale = Boolean(salePrice && salePrice < basePrice);
      const price = hasSale ? salePrice! : basePrice;

      const variantColors = Array.from(
        new Set((live?.variants?.map((v) => v.color) ?? []).filter(Boolean) as string[])
      );
      const colors =
        variantColors.length > 0
          ? variantColors
          : live?.colors?.length
            ? live.colors
            : fb?.colors ?? ["Xanh Navy", "Đen", "Trắng"];

      const variantSizes = Array.from(
        new Set((live?.variants?.map((v) => v.size) ?? []).filter(Boolean) as string[])
      );
      const sizes =
        variantSizes.length > 0
          ? variantSizes
          : live?.sizes?.length
            ? live.sizes
            : DEFAULT_SIZES;

      const product: ProductCardData = live ?? {
        id: `rack-${def.slug}`,
        slug: def.slug,
        name: fb?.name ?? def.slug,
        thumbnail: resolveRackCutout(def.slug) ?? def.cutoutSrc,
        basePrice,
        salePrice,
        material: fb?.material,
        colors,
        sizes,
      };

      return {
        ...def,
        product,
        title: localizeProductName(def.slug, product.name, locale),
        price,
        basePrice,
        hasSale,
        colors,
        sizes,
      };
    });
  }, [products, rackSlots, locale]);

  const total = rackItems.length;

  // Overhead spotlight spring tracking centered 780px boutique cluster inside ~1280px stage
  const spotlightPctRaw = useMotionValue(50);
  const spotlightPctSpring = useSpring(spotlightPctRaw, {
    stiffness: 130,
    damping: 24,
  });
  const spotlightLeft = useMotionTemplate`${spotlightPctSpring}%`;

  useEffect(() => {
    const targetPct =
      selectedIndex !== null
        ? 30
        : isEngaged || !isDesktop
          ? 10 + ((activeIndex + 0.5) / Math.max(1, total)) * 80
          : 50;
    spotlightPctRaw.set(targetPct);
  }, [activeIndex, selectedIndex, isEngaged, isDesktop, total, spotlightPctRaw]);

  const focusHanger = useCallback(
    (nextIdx: number, speedFactor = 0) => {
      const clamped = Math.max(0, Math.min(total - 1, nextIdx));
      if (clamped !== prevActiveRef.current) {
        const dir = clamped > prevActiveRef.current ? 1 : -1;
        prevActiveRef.current = clamped;
        setActiveIndex(clamped);
        playHangerGlide();
        if (!reducedMotion) {
          const sf = Math.max(0, Math.min(1, speedFactor));
          const amp = 2.2 + sf * (5.0 - 2.2);
          setSwaySignal((s) => ({
            index: clamped,
            dir,
            nonce: s.nonce + 1,
            speedFactor: sf,
            amp,
          }));
        }
      }
    },
    [total, reducedMotion]
  );

  const openSpotlight = useCallback(
    (idx: number, mode: "detail" | "look" = "detail") => {
      const item = rackItems[idx];
      if (!item) return;
      focusHanger(idx);
      setHoveredIndex(idx);
      setSpotlightMode(mode);
      setSelectedIndex(idx);
      setSelectedColor(item.colors[0] ?? null);
      setSelectedSize(item.sizes.includes("L") ? "L" : item.sizes[0] ?? "M");
      setAddedFeedback(false);
      playFabricLift();
    },
    [rackItems, focusHanger]
  );

  const closeSpotlight = useCallback(() => {
    const returningIdx = selectedIndex;
    setSelectedIndex(null);
    setSelectedColor(null);
    setHoveredIndex(null);
    setManualEngaged(false);
    setBrowseFace("front");
    playHangerReturn();
    if (returningIdx !== null && !reducedMotion) {
      setSwaySignal((s) => ({
        index: returningIdx,
        dir: 1,
        nonce: s.nonce + 1,
        speedFactor: 0,
        amp: 2.2,
      }));
    }
  }, [selectedIndex, reducedMotion]);

  // Body scroll lock + ESC handler when Spotlight Modal is open
  useEffect(() => {
    if (selectedIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSpotlight();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedIndex, closeSpotlight]);

  const selectedItem = selectedIndex !== null ? rackItems[selectedIndex] ?? null : null;
  const activeItem = rackItems[activeIndex] ?? rackItems[0];

  const handleAddFromSpotlight = () => {
    if (!selectedItem) return;
    const p = selectedItem.product;
    const variant =
      p.variants?.find(
        (v) =>
          v.id &&
          v.size === selectedSize &&
          (selectedColor ? v.color === selectedColor : true) &&
          (v.stock ?? 0) > 0
      ) ??
      p.variants?.find((v) => v.id && v.size === selectedSize && (v.stock ?? 0) > 0) ??
      p.variants?.find((v) => v.id && (v.stock ?? 0) > 0);

    const trimmedMonogram = monogramConfig.text.trim();
    const activeMonogram =
      monogramEnabled && trimmedMonogram.length > 0
        ? { ...monogramConfig, text: trimmedMonogram }
        : undefined;

    const item: LocalCartItem = {
      variantId: variant?.id ?? `rack-${selectedItem.slug}-${selectedSize}`,
      productId: p.id,
      productName: selectedItem.title,
      productSlug: selectedItem.slug,
      thumbnail: selectedItem.cutoutSrc,
      size: variant?.size ?? selectedSize,
      color: variant?.color ?? selectedColor ?? selectedItem.colors[0] ?? "",
      price: Number(variant?.price ?? selectedItem.price),
      quantity: 1,
      maxStock: variant?.stock ?? 10,
      ...(activeMonogram ? { monogram: activeMonogram } : {}),
    };

    if (useAuthStore.getState().isAuthenticated && variant?.id) {
      addCartItem.mutate(item);
    } else {
      useCartStore.getState().addItem(item);
    }

    trackAddToCart(item);
    setAddedFeedback(true);
    const monogramDesc = activeMonogram
      ? ` · ${locale === "en" ? "Monogram" : "Thêu"} "${activeMonogram.text}" (${getMonogramPlacementLabel(activeMonogram.placement, locale)})`
      : "";
    toast.success(tDetail("added"), {
      description: `${item.color ? `${localizeColorName(item.color, locale)} / ` : ""}${item.size}${monogramDesc}`,
    });
    window.setTimeout(() => {
      closeSpotlight();
      openCartDrawer();
    }, 180);
  };

  // Directional velocity tracking + bidirectional touch/pointer swipe
  const handleRackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button > 0) return;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      moved: false,
    };
  };

  const handleRackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;

    // 1. Touch or pointer drag swipe across the rail (<lg or dragging)
    if (d.active && d.pointerId === e.pointerId) {
      const dx = e.clientX - d.startX;
      if (Math.abs(dx) > 28) {
        d.moved = true;
        d.startX = e.clientX;
        setManualEngaged(true);
        if (dx < 0) {
          // Right -> Left swipe: front 45deg oblique
          setBrowseFace("front");
          focusHanger(activeIndex + 1, 0.55);
        } else {
          // Left -> Right swipe: back 135deg oblique
          setBrowseFace("back");
          focusHanger(activeIndex - 1, 0.55);
        }
      }
      return;
    }

    // 2. Desktop hover glide: track cursor velocity & direction with 10px hysteresis deadzone
    if (e.pointerType === "mouse" && isDesktop && selectedIndex === null) {
      const container = railRef.current;
      if (container) {
        const rect = container.getBoundingClientRect();
        badgeX.set(e.clientX - rect.left + 14);
        badgeY.set(e.clientY - rect.top - 26);
      }

      const now = performance.now();
      const prev = lastPointerRef.current;
      if (prev.x === null) {
        prev.x = e.clientX;
        prev.t = now;
        return;
      }

      const dx = e.clientX - prev.x;
      const dt = Math.max(4, now - prev.t);
      prev.x = e.clientX;
      prev.t = now;

      const vx = dx / dt;
      const sf = Math.max(0, Math.min(1, Math.abs(vx) / 1.4));
      latestSpeedRef.current = sf;

      if (Math.abs(dx) > 0) {
        if ((prev.accumDx > 0 && dx < 0) || (prev.accumDx < 0 && dx > 0)) {
          prev.accumDx = dx;
        } else {
          prev.accumDx += dx;
        }

        if (prev.accumDx <= -10) {
          prev.accumDx = -10;
          setBrowseFace("front");
        } else if (prev.accumDx >= 10) {
          prev.accumDx = 10;
          setBrowseFace("back");
        }
      }
    }
  };

  const handleRackPointerEnd = () => {
    dragRef.current.active = false;
    dragRef.current.pointerId = null;
  };

  // Keyboard ArrowLeft / ArrowRight rail gliding when hovered (and spotlight modal is closed)
  useEffect(() => {
    if (hoveredIndex === null || selectedIndex !== null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setManualEngaged(true);
        setBrowseFace("front");
        focusHanger(activeIndex + 1, 0.45);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setManualEngaged(true);
        setBrowseFace("back");
        focusHanger(activeIndex - 1, 0.45);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hoveredIndex, selectedIndex, activeIndex, focusHanger]);

  return (
    <section
      aria-labelledby="atelier-rack-heading"
      className="relative overflow-hidden border-y border-line bg-elevated py-16 text-fg md:py-24"
    >
      {/* Commercial Reactive Backdrop behind the rack */}
      <GarmentRackBackdrop
        items={rackItems}
        activeIndex={activeIndex}
        total={total}
        spotlightX={spotlightLeft}
        engaged={isEngaged || !isDesktop}
      />

      <div className="container-page relative z-10">
        {/* Editorial Header */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <div>
            <p className="overline-text">
              {locale === "en"
                ? "Atelier Rail · Interactive Showroom"
                : "Sào Trưng Bày · Phòng Thử Tương Tác"}
            </p>
            <h2
              id="atelier-rack-heading"
              className="mt-2 font-display text-3xl font-normal text-fg md:text-5xl"
            >
              {locale === "en" ? (
                <>
                  Curated <em className="italic text-bronze">Couture</em> Rail
                </>
              ) : (
                <>
                  Sào Trưng Bày <em className="italic text-bronze">Atelier</em>
                </>
              )}
            </h2>
          </div>

          <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              data-testid="rack-face-toggle"
              onClick={() => {
                setManualEngaged(true);
                setBrowseFace((f) => (f === "front" ? "back" : "front"));
              }}
              aria-pressed={browseFace === "back"}
              className={cn(
                "inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-[2px] border px-2.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors sm:px-3 sm:text-[11px] sm:tracking-[0.14em]",
                browseFace === "back"
                  ? "border-bronze bg-bronze/15 text-fg"
                  : "border-line bg-surface/90 text-fg-secondary hover:border-line-strong hover:text-fg"
              )}
            >
              <RotateCw className="h-3.5 w-3.5 shrink-0 text-bronze" aria-hidden="true" />
              <span>
                {browseFace === "back" ? (
                  <>
                    {locale === "en" ? "Back" : "Mặt sau"}
                    <span className="hidden sm:inline"> 135°</span>
                  </>
                ) : (
                  <>
                    {locale === "en" ? "Front" : "Mặt trước"}
                    <span className="hidden sm:inline"> 45°</span>
                  </>
                )}
              </span>
            </button>

            <button
              type="button"
              data-testid="rack-audio-toggle"
              onClick={toggleAudio}
              aria-pressed={audioEnabled}
              aria-label={
                locale === "en"
                  ? audioEnabled
                    ? "Mute salon rail sound"
                    : "Enable salon rail sound"
                  : audioEnabled
                    ? "Tắt âm thanh sào áo"
                    : "Bật âm thanh sào áo"
              }
              className={cn(
                "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[2px] border px-2.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors sm:px-3",
                audioEnabled
                  ? "border-bronze bg-bronze/15 text-fg"
                  : "border-line bg-surface/90 text-fg-secondary hover:border-line-strong hover:text-fg"
              )}
            >
              {audioEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-fg-muted" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {locale === "en" ? "Sound" : "Âm thanh"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setManualEngaged(true);
                focusHanger(activeIndex - 1);
              }}
              disabled={activeIndex === 0}
              aria-label={locale === "en" ? "Previous garment" : "Áo trước"}
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] border border-line bg-surface/90 text-fg transition-colors hover:border-line-strong disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[3.25rem] whitespace-nowrap text-center font-mono text-xs tabular-nums text-fg-secondary sm:min-w-[4rem]">
              {activeItem.lookCode} / 0{total}
            </span>
            <button
              type="button"
              onClick={() => {
                setManualEngaged(true);
                focusHanger(activeIndex + 1);
              }}
              disabled={activeIndex === total - 1}
              aria-label={locale === "en" ? "Next garment" : "Áo tiếp theo"}
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] border border-line bg-surface/90 text-fg transition-colors hover:border-line-strong disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Couture Rail + Directional Hand-Flip Boutique Cluster */}
        <div
          ref={railRef}
          data-rack-state={isEngaged ? "engaged" : "resting"}
          data-browse-face={browseFace}
          onMouseLeave={() => {
            lastPointerRef.current = { x: null, t: 0, accumDx: 0 };
            latestSpeedRef.current = 0;
            if (selectedIndex === null) {
              setHoveredIndex(null);
              setManualEngaged(false);
              setBrowseFace("front");
            }
          }}
          onPointerDown={handleRackPointerDown}
          onPointerMove={handleRackPointerMove}
          onPointerUp={handleRackPointerEnd}
          onPointerCancel={handleRackPointerEnd}
          className="relative overflow-hidden px-2 pt-0 touch-pan-y sm:px-6"
        >
          {/* Whisper-minimal cursor directional indicator (fine-pointer desktop only) */}
          {isDesktop && isEngaged && selectedIndex === null && (
            <motion.div
              data-testid="rack-direction-badge"
              aria-hidden="true"
              style={{ transform: badgeTransform }}
              className="pointer-events-none absolute left-0 top-0 z-40 hidden rounded-[2px] border border-bronze/40 bg-surface/90 px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-fg shadow-md backdrop-blur-md lg:block"
            >
              {browseFace === "back"
                ? locale === "en"
                  ? "BACK 135° →"
                  : "MẶT SAU →"
                : locale === "en"
                  ? "← FRONT 45°"
                  : "← MẶT TRƯỚC"}
            </motion.div>
          )}

          {/* Sleek 6px Cylindrical Brushed Antique-Brass Showroom Bar + Machined Wall Collars (z-20: sits cleanly between vertical back stem z-10 and front-wrapping curved hook tip z-30) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[15px] z-20 h-[6px] rounded-full"
            style={{
              background: isDark
                ? "linear-gradient(180deg, #DFD3B8 0%, #F3E9D2 26%, #A5906A 54%, #4A3E2A 84%, #292217 94%, #5C4E35 100%)"
                : "linear-gradient(180deg, #DFD3B8 0%, #F5ECD8 26%, #A5906A 54%, #4B3F2C 84%, #31281B 94%, #6C5C41 100%)",
              boxShadow: isDark
                ? "0 5px 12px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 248, 232, 0.4)"
                : "0 4px 10px rgba(28, 24, 18, 0.2), inset 0 1px 0 rgba(255, 252, 242, 0.6)",
            }}
          >
            {/* Left Machined End Bracket & Bronze Wall Collar */}
            <div
              className="absolute -top-[8px] left-0 h-[22px] w-2 rounded-full border border-bronze/70"
              style={{
                background: isDark
                  ? "linear-gradient(90deg, #1E1B16 0%, #D9C6A3 52%, #3B3325 100%)"
                  : "linear-gradient(90deg, #3D3321 0%, #EFE2C8 52%, #8C7853 100%)",
              }}
            />
            <div
              className="absolute -top-[3px] left-2 h-[12px] w-1.5 rounded-r-full"
              style={{
                background: isDark
                  ? "linear-gradient(180deg, #D9C6A3 0%, #7C6A4A 55%, #2B2419 100%)"
                  : "linear-gradient(180deg, #EFE2C8 0%, #9C8761 55%, #463A27 100%)",
              }}
            />

            {/* Right Machined End Bracket & Bronze Wall Collar */}
            <div
              className="absolute -top-[8px] right-0 h-[22px] w-2 rounded-full border border-bronze/70"
              style={{
                background: isDark
                  ? "linear-gradient(90deg, #3B3325 0%, #D9C6A3 48%, #1E1B16 100%)"
                  : "linear-gradient(90deg, #8C7853 0%, #EFE2C8 48%, #3D3321 100%)",
              }}
            />
            <div
              className="absolute -top-[3px] right-2 h-[12px] w-1.5 rounded-l-full"
              style={{
                background: isDark
                  ? "linear-gradient(180deg, #D9C6A3 0%, #7C6A4A 55%, #2B2419 100%)"
                  : "linear-gradient(180deg, #EFE2C8 0%, #9C8761 55%, #463A27 100%)",
              }}
            />
          </div>

          {/* Synchronized Front Hook Crown & Slender Stem Overlay (z-30: passes IN FRONT OF the z-20 brass rod using each garment's own original photographed brass wire while the short back tip stays behind the rod at z-10!) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 top-0 z-30 h-[56px] sm:inset-x-6"
          >
            <div
              className="relative mx-auto flex h-full w-full items-start justify-center lg:grid lg:w-[86%] lg:max-w-[1060px] lg:grid-cols-9"
              style={{ perspective: "1200px" }}
            >
              {rackItems.map((item, idx) => {
                const isSelected = selectedIndex === idx;
                const isOtherDimmed = selectedIndex !== null && !isSelected;
                const offset = idx - activeIndex;
                const absOffset = Math.abs(offset);
                const isActive = offset === 0;

                let hookX = 0;
                let hookScale = 0.94;
                let hookRotateY = 26;
                let hookOpacity = 0.98 - idx * 0.012;
                let hookBackFace = false;

                if (isDesktop) {
                  if (!isEngaged) {
                    hookX = 0;
                    hookScale = 0.94;
                    hookRotateY = 26;
                    hookOpacity = 0.98 - idx * 0.012;
                  } else if (isActive) {
                    hookX = 0;
                    hookScale = 1.07;
                    hookRotateY = browseFace === "back" ? -8 : 8;
                    hookOpacity = isSelected ? 0.14 : 1;
                    hookBackFace = browseFace === "back";
                  } else {
                    const basePart = Math.min(72, 52 + (absOffset - 1) * 5);
                    const edgeFactor =
                      idx < activeIndex
                        ? Math.min(1, (idx + 1) / 2.2)
                        : Math.min(1, (total - idx) / 2.2);
                    const partX = Math.round(
                      (basePart + swaySignal.speedFactor * 16) * (0.55 + 0.45 * edgeFactor)
                    );
                    hookX = idx < activeIndex ? -partX : partX;
                    hookScale = 0.9;
                    hookRotateY = idx < activeIndex ? 22 : -18;
                    hookOpacity = isOtherDimmed
                      ? 0.14
                      : Math.max(0.62, 0.88 - (absOffset - 1) * 0.05);
                  }
                } else {
                  hookX = 0;
                  hookScale = isActive ? 1.04 : 0.86;
                  hookRotateY = isActive
                    ? browseFace === "back"
                      ? -8
                      : 8
                    : offset < 0
                      ? 22
                      : -22;
                  hookOpacity = isOtherDimmed
                    ? 0.14
                    : isActive
                      ? isSelected
                        ? 0.14
                        : 1
                      : absOffset === 1
                        ? 0.78
                        : 0;
                  hookBackFace = isActive && browseFace === "back";
                }

                const dominoFactor =
                  absOffset === 0
                    ? 1
                    : absOffset === 1
                      ? 0.65
                      : absOffset === 2
                        ? 0.35
                        : 0;
                const swayDelay =
                  absOffset === 0 ? 0 : absOffset === 1 ? 0.04 : absOffset === 2 ? 0.08 : 0;
                const dominoAmp = swaySignal.amp * dominoFactor;
                const shouldSway =
                  !reducedMotion &&
                  swaySignal.nonce > 0 &&
                  (isEngaged || !isDesktop) &&
                  dominoAmp > 0;
                const hookSway = shouldSway
                  ? [
                      0,
                      swaySignal.dir * -dominoAmp,
                      swaySignal.dir * (dominoAmp * 0.45),
                      0,
                    ]
                  : 0;

                return (
                  <div
                    key={`hook-front-${item.slug}`}
                    className="absolute top-0 flex h-full w-[56vw] max-w-[220px] justify-center lg:static lg:w-full lg:min-w-0 lg:max-w-none"
                    style={{
                      left: !isDesktop
                        ? `calc(50% + ${offset} * clamp(114px, 27vw, 200px) - min(28vw, 110px))`
                        : undefined,
                      transition: !isDesktop
                        ? "left 340ms cubic-bezier(0.16, 1, 0.3, 1)"
                        : undefined,
                    }}
                  >
                    <motion.div
                      animate={
                        reducedMotion
                          ? { opacity: hookOpacity }
                          : {
                              x: hookX,
                              scale: hookScale,
                              rotateY: hookRotateY,
                              rotateZ: hookSway,
                              opacity: hookOpacity,
                            }
                      }
                      transition={{
                        x: HANGER_SPRING,
                        scale: HANGER_SPRING,
                        rotateY: HANGER_SPRING,
                        opacity: { duration: 0.24 },
                        rotateZ: {
                          duration: 0.56,
                          delay: swayDelay,
                          ease: [0.23, 1, 0.32, 1],
                        },
                      }}
                      style={{
                        // Locked to exact center axis of the 15..21px sleek 6px brass rod (15 + 3 = 18px)
                        transformOrigin: "50% 18px",
                        transformStyle: "preserve-3d",
                      }}
                      className="pointer-events-none flex flex-col items-center will-change-transform"
                    >
                      {/* Exact same garment image clipped to ONLY the top crown + short curved front hook tip (wrapping OVER & DOWN IN FRONT of the 6px rod and peeking cleanly past the bottom edge, while the vertical stem + walnut hanger hang cleanly BEHIND the rod at z-10!) */}
                      <div
                        className="pointer-events-none relative mt-[11px] aspect-[10/13] w-52 sm:mt-[11px] sm:w-56 lg:mt-[10px] lg:w-[240px] xl:mt-[10px] xl:w-[260px]"
                        style={{
                          clipPath: hookBackFace
                            ? "polygon(44% 0%, 54% 0%, 54% 1.45%, 50.1% 1.45%, 50.1% 9.8%, 44% 9.8%)"
                            : "polygon(45% 0%, 55% 0%, 55% 1.45%, 50.1% 1.45%, 50.1% 5.5%, 45% 5.5%)",
                          filter: "drop-shadow(0.8px 1px 1.1px rgba(18, 12, 5, 0.36))",
                        }}
                      >
                        <Image
                          src={item.angledCutoutSrc}
                          alt=""
                          fill
                          loading="eager"
                          sizes="(min-width: 1280px) 260px, 240px"
                          className={cn(
                            "pointer-events-none object-contain object-top transition-opacity duration-200",
                            hookBackFace ? "opacity-0" : "opacity-100"
                          )}
                        />
                        <Image
                          src={item.backAngledSrc}
                          alt=""
                          fill
                          loading="eager"
                          sizes="(min-width: 1280px) 260px, 240px"
                          className={cn(
                            "pointer-events-none object-contain object-top transition-opacity duration-200",
                            hookBackFace ? "opacity-100" : "opacity-0"
                          )}
                        />
                      </div>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full-Rail 9-Piece Boutique Cluster (z-10: spans 86% of brass bar with ~7% breathing room on both ends) */}
          <div
            className="relative z-10 mx-auto flex h-[356px] w-full items-start justify-center sm:h-[390px] lg:grid lg:h-[410px] lg:w-[86%] lg:max-w-[1060px] lg:grid-cols-9"
            style={{ perspective: "1200px" }}
          >
            {rackItems.map((item, idx) => {
              const isSelected = selectedIndex === idx;
              const isOtherDimmed = selectedIndex !== null && !isSelected;
              const offset = idx - activeIndex;
              const absOffset = Math.abs(offset);
              const isActive = offset === 0;

              // Resting vs Engaged geometry (y locked at 0 on cylindrical rail!)
              let targetX = 0;
              const targetY = 0;
              let targetScale = 0.94;
              let targetRotateY = 26;
              let targetOpacity = 0.98 - idx * 0.012;
              let zIndex = 18 - idx;
              let showBackFace = false;

              if (isDesktop) {
                if (!isEngaged) {
                  // Serene full-rail boutique cluster (45deg stacked across ~86% of rod)
                  targetX = 0;
                  targetScale = 0.94;
                  targetRotateY = 26;
                  targetOpacity = 0.98 - idx * 0.012;
                  zIndex = 18 - idx;
                  showBackFace = false;
                } else if (isActive) {
                  // Directional Hand-Flip: natural oblique rail angle (NO flat 0deg until clicked!)
                  targetX = 0;
                  targetScale = 1.07;
                  targetRotateY = browseFace === "back" ? -8 : 8;
                  targetOpacity = isSelected ? 0.14 : 1;
                  zIndex = 35;
                  showBackFace = browseFace === "back";
                } else {
                  const basePart = Math.min(72, 52 + (absOffset - 1) * 5);
                  const edgeFactor =
                    idx < activeIndex
                      ? Math.min(1, (idx + 1) / 2.2)
                      : Math.min(1, (total - idx) / 2.2);
                  const partX = Math.round(
                    (basePart + swaySignal.speedFactor * 16) * (0.55 + 0.45 * edgeFactor)
                  );
                  if (idx < activeIndex) {
                    targetX = -partX;
                    targetScale = 0.9;
                    targetRotateY = 22;
                  } else {
                    targetX = partX;
                    targetScale = 0.9;
                    targetRotateY = -18;
                  }
                  targetOpacity = isOtherDimmed
                    ? 0.14
                    : Math.max(0.62, 0.88 - (absOffset - 1) * 0.05);
                  zIndex = 20 - absOffset;
                  showBackFace = false;
                }
              } else {
                // Mobile / iPad (< lg): oblique front 45deg / back 135deg; +/-1 peek angled
                targetX = 0;
                targetScale = isActive ? 1.04 : 0.86;
                targetRotateY = isActive
                  ? browseFace === "back"
                    ? -8
                    : 8
                  : offset < 0
                    ? 22
                    : -22;
                targetOpacity = isOtherDimmed
                  ? 0.14
                  : isActive
                    ? isSelected
                      ? 0.14
                      : 1
                    : absOffset === 1
                      ? 0.78
                      : 0;
                zIndex = isActive ? 25 : 20 - absOffset;
                showBackFace = isActive && browseFace === "back";
              }

              // Domino Wave Physics radiating out from activeIndex
              const dominoFactor =
                absOffset === 0
                  ? 1
                  : absOffset === 1
                    ? 0.65
                    : absOffset === 2
                      ? 0.35
                      : 0;
              const swayDelay =
                absOffset === 0 ? 0 : absOffset === 1 ? 0.04 : absOffset === 2 ? 0.08 : 0;
              const dominoAmp = swaySignal.amp * dominoFactor;
              const shouldSway =
                !reducedMotion &&
                swaySignal.nonce > 0 &&
                (isEngaged || !isDesktop) &&
                dominoAmp > 0;
              const swayKeyframes = shouldSway
                ? [
                    0,
                    swaySignal.dir * -dominoAmp,
                    swaySignal.dir * (dominoAmp * 0.45),
                    0,
                  ]
                : 0;

              return (
                <div
                  key={item.slug}
                  className={cn(
                    // Stationary Hit-Target: outer wrapper NEVER moves on hover!
                    "absolute top-0 flex h-full w-[56vw] max-w-[220px] justify-center lg:static lg:w-full lg:min-w-0 lg:max-w-none",
                    !isDesktop && absOffset > 1 && "pointer-events-none"
                  )}
                  style={{
                    zIndex,
                    left: !isDesktop
                      ? `calc(50% + ${offset} * clamp(114px, 27vw, 200px) - min(28vw, 110px))`
                      : undefined,
                    transition: !isDesktop
                      ? "left 340ms cubic-bezier(0.16, 1, 0.3, 1)"
                      : undefined,
                  }}
                  onMouseEnter={() => {
                    if (selectedIndex !== null) return;
                    setHoveredIndex(idx);
                    focusHanger(idx, latestSpeedRef.current);
                  }}
                >
                  <button
                    type="button"
                    data-testid={`rack-item-${item.slug}`}
                    onClick={() => {
                      if (dragRef.current.moved) return;
                      openSpotlight(idx, "detail");
                    }}
                    aria-label={`${item.title} — ${formatPrice(item.price)}`}
                    className="group relative flex h-full w-full min-w-0 cursor-pointer flex-col items-center pt-0 focus-visible:ring-2 focus-visible:ring-bronze"
                  >
                    <motion.div
                      animate={
                        reducedMotion
                          ? { opacity: targetOpacity }
                          : {
                              x: targetX,
                              y: targetY,
                              scale: targetScale,
                              rotateY: targetRotateY,
                              rotateZ: swayKeyframes,
                              opacity: targetOpacity,
                            }
                      }
                      transition={{
                        x: HANGER_SPRING,
                        y: HANGER_SPRING,
                        scale: HANGER_SPRING,
                        rotateY: HANGER_SPRING,
                        opacity: { duration: 0.24 },
                        rotateZ: {
                          duration: 0.56,
                          delay: swayDelay,
                          ease: [0.23, 1, 0.32, 1],
                        },
                      }}
                      style={{
                        // Pivot locked at the exact sleek 6px brass rod center axis (top 15px + half 6px = 18px)
                        transformOrigin: "50% 18px",
                        transformStyle: "preserve-3d",
                      }}
                      className="pointer-events-none flex flex-col items-center will-change-transform"
                    >
                      {/* Photorealistic Real-Hanger 800x1040 Cutout Frame (inner arch crown sits at y=15px right on top of the z-20 sleek 6px brass bar while vertical stem + wood stay cleanly BEHIND the bar!) */}
                      <div
                        className="pointer-events-none relative mt-[11px] aspect-[10/13] w-52 sm:mt-[11px] sm:w-56 lg:mt-[10px] lg:w-[240px] xl:mt-[10px] xl:w-[260px]"
                        style={{
                          filter: isDark
                            ? "drop-shadow(10px 18px 22px rgba(0, 0, 0, 0.65))"
                            : "drop-shadow(10px 16px 20px rgba(10, 10, 11, 0.18))",
                        }}
                      >
                        {/* 3/4 Oblique Front (45deg) */}
                        <Image
                          src={item.angledCutoutSrc}
                          alt={item.title}
                          fill
                          loading="eager"
                          sizes="(min-width: 1280px) 260px, 240px"
                          className={cn(
                            "pointer-events-none object-contain object-top transition-opacity duration-200",
                            showBackFace ? "opacity-0" : "opacity-100"
                          )}
                        />

                        {/* 3/4 Oblique Back (135deg) */}
                        <Image
                          src={item.backAngledSrc}
                          alt=""
                          aria-hidden={!showBackFace}
                          fill
                          loading="eager"
                          sizes="(min-width: 1280px) 260px, 240px"
                          className={cn(
                            "pointer-events-none object-contain object-top transition-opacity duration-200",
                            showBackFace ? "opacity-100" : "opacity-0"
                          )}
                        />
                      </div>
                    </motion.div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile (< lg) Minimal 9-Piece Swipe & Progress Hairline */}
        <div className="mt-2 flex flex-col items-center gap-2 lg:hidden">
          <div
            role="tablist"
            aria-label={locale === "en" ? "Select garment on rail" : "Chọn thiết kế trên sào"}
            className="flex items-center justify-center gap-1.5"
          >
            {rackItems.map((item, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={item.slug}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`${item.lookCode} · ${item.title}`}
                  onClick={() => {
                    setManualEngaged(true);
                    focusHanger(idx, 0.35);
                  }}
                  className="flex h-6 items-center px-0.5"
                >
                  <span
                    className={cn(
                      "block h-[2px] rounded-full transition-[width,background-color] duration-300",
                      isCurrent ? "w-6 bg-bronze" : "w-2 bg-line-strong"
                    )}
                  />
                </button>
              );
            })}
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg-muted">
            {locale === "en"
              ? `← Swipe ${total} Pieces · ${String(activeIndex + 1).padStart(2, "0")}/${String(total).padStart(2, "0")} →`
              : `← Vuốt xem ${total} thiết kế · ${String(activeIndex + 1).padStart(2, "0")}/${String(total).padStart(2, "0")} →`}
          </p>
        </div>

        {/* Active Garment Editorial Caption Below Rail */}
        <div className="mt-4 flex flex-col items-center justify-between gap-4 border-t border-line pt-5 text-center sm:flex-row sm:text-left">
          <div>
            {isDesktop && !isEngaged ? (
              <>
                <p className="font-display text-xl font-medium text-fg sm:text-2xl">
                  {locale === "en"
                    ? `Curated ${String(total).padStart(2, "0")}-Piece Atelier Collection`
                    : `Sào Trưng Bày ${String(total).padStart(2, "0")} Thiết Kế Tuyển Chọn`}
                </p>
                <p className="mt-1 font-mono text-[11px] tracking-wider text-fg-muted">
                  {locale === "en"
                    ? "Glide cursor across hangers to part & turn face-forward · Click to inspect"
                    : "Lướt chuột qua từng móc để rẽ áo & xoay chính diện · Bấm để nhấc áo ra xem"}
                </p>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-bronze">
                    {activeItem.lookCode}
                  </span>
                  <span className="font-display text-2xl font-medium text-fg sm:text-3xl">
                    {activeItem.title}
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-fg-secondary">
                    {formatPrice(activeItem.price)}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] tracking-wider text-fg-muted">
                  {locale === "en"
                    ? "Glide along the rail to part garments · Click any piece to lift off hanger"
                    : "Lướt rẽ áo trên sào · Bấm để nhấc áo ra xem"}
                </p>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              data-testid="rack-open-look-btn"
              onClick={() => openSpotlight(activeIndex, "look")}
              className="btn-secondary min-h-[44px] gap-2 px-5"
            >
              <Layers className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
              <span>{locale === "en" ? "Complete Look" : "Phối trọn bộ"}</span>
            </button>

            <button
              type="button"
              onClick={() => openSpotlight(activeIndex, "detail")}
              className="btn-primary min-h-[44px] gap-2 px-6"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === "en" ? "Lift Piece" : "Nhấc Áo Ra Xem"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Portaled Commercial Spotlight Modal */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {selectedItem && selectedIndex !== null && (
              <motion.div
                key="rack-spotlight-dialog"
                role="dialog"
                aria-modal="true"
                aria-label={selectedItem.title}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                className="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-6"
              >
                {/* Full-screen Commercial Studio Backdrop morphing live with swatches */}
                <div
                  onClick={closeSpotlight}
                  className="fixed inset-0 bg-canvas/95 backdrop-blur-md"
                >
                  <GarmentRackBackdrop
                    items={rackItems}
                    activeIndex={selectedIndex}
                    total={total}
                    spotlightX={spotlightLeft}
                    selectedColor={selectedColor}
                    fullscreen
                    engaged
                  />
                </div>

                {/* Spotlight Stage with Mode Switcher (Chi tiết thiết kế | Phối trọn bộ Look) */}
                <div className="relative z-10 isolate max-h-[92svh] w-full max-w-5xl overflow-y-auto rounded-[2px] border border-line bg-surface/95 p-4 sm:p-5 md:p-8">
                  {/* Top Editorial Mode Switcher + Return to Rail Close */}
                  <div className="mb-5 flex flex-nowrap items-center justify-between gap-2 border-b border-line pb-4">
                    <div
                      role="tablist"
                      aria-label={locale === "en" ? "Spotlight mode" : "Chế độ xem"}
                      className="inline-flex min-w-0 items-center gap-1 rounded-[2px] border border-line bg-elevated p-1"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={spotlightMode === "detail"}
                        onClick={() => setSpotlightMode("detail")}
                        className={cn(
                          "min-h-[44px] whitespace-nowrap rounded-[2px] px-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] transition-colors sm:px-4 sm:text-[11px] sm:tracking-[0.16em]",
                          spotlightMode === "detail"
                            ? "bg-cta text-cta-fg"
                            : "text-fg-secondary hover:text-fg"
                        )}
                      >
                        <span className="sm:hidden">
                          {locale === "en" ? "Details" : "Chi tiết"}
                        </span>
                        <span className="hidden sm:inline">
                          {locale === "en" ? "Design Details" : "Chi tiết thiết kế"}
                        </span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        data-testid="spotlight-tab-look"
                        aria-selected={spotlightMode === "look"}
                        onClick={() => setSpotlightMode("look")}
                        className={cn(
                          "inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-[2px] px-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] transition-colors sm:px-4 sm:text-[11px] sm:tracking-[0.16em]",
                          spotlightMode === "look"
                            ? "bg-cta text-cta-fg"
                            : "text-fg-secondary hover:text-fg"
                        )}
                      >
                        <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="sm:hidden">
                          {locale === "en" ? "Complete Look" : "Phối bộ"}
                        </span>
                        <span className="hidden sm:inline">
                          {locale === "en" ? "Complete The Look" : "Phối trọn bộ Look"}
                        </span>
                      </button>
                    </div>

                    <button
                      type="button"
                      data-testid="rack-close-btn"
                      onClick={closeSpotlight}
                      aria-label={
                        locale === "en" ? "Return to rail" : "Treo lại lên sào"
                      }
                      className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[2px] border border-line bg-elevated px-2.5 font-mono text-[10px] uppercase tracking-wider text-fg-secondary transition-colors hover:border-cta hover:text-fg sm:px-3.5"
                    >
                      <span className="hidden sm:inline">
                        {locale === "en" ? "Hang Back" : "Treo lại lên sào"}
                      </span>
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {spotlightMode === "look" ? (
                    <CompleteTheLookPanel
                      leadItem={{
                        slug: selectedItem.slug,
                        title: selectedItem.title,
                        cutoutSrc: selectedItem.cutoutSrc,
                        price: selectedItem.price,
                        sizes: selectedItem.sizes,
                        colors: selectedItem.colors,
                        product: selectedItem.product,
                      }}
                      selectedLeadSize={selectedSize}
                      selectedLeadColor={selectedColor}
                      onLeadSizeChange={setSelectedSize}
                      onCloseModal={closeSpotlight}
                    />
                  ) : (
                    <Garment360Spotlight
                      item={{
                        slug: selectedItem.slug,
                        lookCode: selectedItem.lookCode,
                        watermark: selectedItem.watermark,
                        title: selectedItem.title,
                        price: selectedItem.price,
                        basePrice: selectedItem.basePrice,
                        hasSale: selectedItem.hasSale,
                        colors: selectedItem.colors,
                        sizes: selectedItem.sizes,
                        turntableFrames: selectedItem.turntableFrames,
                        fabricSpec: localizeProductMaterial(
                          selectedItem.slug,
                          selectedItem.fabricSpec,
                          locale
                        ),
                        product: selectedItem.product,
                      }}
                      isDark={isDark}
                      selectedColor={selectedColor}
                      onSelectColor={setSelectedColor}
                      selectedSize={selectedSize}
                      onSelectSize={setSelectedSize}
                      addedFeedback={addedFeedback}
                      monogramEnabled={monogramEnabled}
                      onToggleMonogram={setMonogramEnabled}
                      monogram={monogramConfig}
                      onChangeMonogram={setMonogramConfig}
                      onAddToBag={handleAddFromSpotlight}
                      onClose={closeSpotlight}
                    />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}

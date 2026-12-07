"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { ChevronLeft, ChevronRight, Heart, Plus } from "lucide-react";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";
import { localizeProductName } from "@/lib/catalog-i18n";
import { PRODUCT_MEDIA_MAP, resolveProductImage } from "@/lib/catalog-media";
import { cn, formatPrice } from "@/lib/utils";
import { trackAddToCart } from "@/lib/analytics";
import { useCartMutations } from "@/hooks/use-cart-mutations";
import { useAuthStore } from "@/stores/auth-store";
import { useCartStore, type LocalCartItem } from "@/stores/cart-store";
import { useUiStore } from "@/stores/ui-store";
import { useTheme } from "@/components/theme-provider";
import type { ProductCardData } from "@/components/product/product-card";

export interface ShowcaseRunwayLookDTO {
  id: string;
  order: number;
  lookNumber: string;
  subtitleVi: string;
  subtitleEn: string;
  modelSrc: string;
  piece1Product: ProductCardData;
  piece2Product?: ProductCardData | null;
  piece1StudioBg?: string | null;
  piece2StudioBg?: string | null;
}

interface NaiadeCinemaStageProps {
  products: ProductCardData[];
  runwayLooks?: ShowcaseRunwayLookDTO[];
}

interface LookPieceDef {
  slug: string;
  fallbackNameVi: string;
  fallbackNameEn: string;
  fallbackPrice: number;
  fallbackThumb: string;
  studioBg: string;
  defaultSize: string;
  defaultColor: string;
}

interface RunwayLookDef {
  id: string;
  number: string;
  modelSrc: string;
  subtitleVi: string;
  subtitleEn: string;
  pieces: [LookPieceDef, LookPieceDef];
}

// Exactly 2 curated hero pieces per Look so the left vertical reel always shows 2 full-bleed pieces cleanly
const RUNWAY_LOOKS: RunwayLookDef[] = [
  {
    id: "look-01",
    number: "01",
    modelSrc: "/media/runway/look-01.webp",
    subtitleVi: "Polo Piqué & Quần Ống Rộng",
    subtitleEn: "Midnight Piqué Tailoring",
    pieces: [
      {
        slug: "polo-premium-navy",
        fallbackNameVi: "Polo Premium Navy",
        fallbackNameEn: "Navy Piqué Polo",
        fallbackPrice: 329000,
        fallbackThumb: PRODUCT_MEDIA_MAP["polo-premium-navy"],
        studioBg: "linear-gradient(90deg, #e3dccc 0%, #e3dccc 24%, #d2c5b4 76%, #d2c5b4 100%)",
        defaultSize: "L",
        defaultColor: "Xanh Navy",
      },
      {
        slug: "quan-wide-leg-den",
        fallbackNameVi: "Quần Wide-leg Đen",
        fallbackNameEn: "Pleated Wide-Leg Trousers",
        fallbackPrice: 489000,
        fallbackThumb: PRODUCT_MEDIA_MAP["quan-wide-leg-den"],
        studioBg: "linear-gradient(90deg, #f2f3ed 0%, #f2f3ed 24%, #e5e5e0 76%, #e5e5e0 100%)",
        defaultSize: "L",
        defaultColor: "Đen",
      },
    ],
  },
  {
    id: "look-02",
    number: "02",
    modelSrc: "/media/runway/look-02.webp",
    subtitleVi: "Sơ Mi Oxford Chải Kỹ",
    subtitleEn: "Combed Sky Oxford",
    pieces: [
      {
        slug: "so-mi-oxford-xanh",
        fallbackNameVi: "Sơ Mi Oxford Xanh",
        fallbackNameEn: "Sky Blue Oxford Shirt",
        fallbackPrice: 429000,
        fallbackThumb: PRODUCT_MEDIA_MAP["so-mi-oxford-xanh"],
        studioBg: "linear-gradient(90deg, #d9d1c1 0%, #d9d1c1 24%, #eae4d8 76%, #eae4d8 100%)",
        defaultSize: "L",
        defaultColor: "Xanh Nhạt",
      },
      {
        slug: "quan-wide-leg-den",
        fallbackNameVi: "Quần Wide-leg Đen",
        fallbackNameEn: "Pleated Wide-Leg Trousers",
        fallbackPrice: 489000,
        fallbackThumb: PRODUCT_MEDIA_MAP["quan-wide-leg-den"],
        studioBg: "linear-gradient(90deg, #f2f3ed 0%, #f2f3ed 24%, #e5e5e0 76%, #e5e5e0 100%)",
        defaultSize: "L",
        defaultColor: "Đen",
      },
    ],
  },
  {
    id: "look-03",
    number: "03",
    modelSrc: "/media/runway/look-03.webp",
    subtitleVi: "Sơ Mi Linen Bỉ & Túi Tote",
    subtitleEn: "Belgian Sand Linen",
    pieces: [
      {
        slug: "so-mi-linen-be",
        fallbackNameVi: "Sơ Mi Linen Be",
        fallbackNameEn: "Sand Belgian Linen Shirt",
        fallbackPrice: 529000,
        fallbackThumb: PRODUCT_MEDIA_MAP["so-mi-linen-be"],
        studioBg: "linear-gradient(90deg, #cacbc5 0%, #cacbc5 24%, #e4e5e0 76%, #e4e5e0 100%)",
        defaultSize: "L",
        defaultColor: "Be Cát",
      },
      {
        slug: "tui-tote-daily",
        fallbackNameVi: "Túi Tote Daily",
        fallbackNameEn: "Atelier Canvas Tote",
        fallbackPrice: 249000,
        fallbackThumb: PRODUCT_MEDIA_MAP["tui-tote-daily"],
        studioBg: "linear-gradient(90deg, #e5e1d5 0%, #e5e1d5 24%, #f3efe4 76%, #f3efe4 100%)",
        defaultSize: "ONE SIZE",
        defaultColor: "Đen",
      },
    ],
  },
  {
    id: "look-04",
    number: "04",
    modelSrc: "/media/runway/look-04.webp",
    subtitleVi: "Bomber Olive & Compact 240 GSM",
    subtitleEn: "Structured Olive Bomber",
    pieces: [
      {
        slug: "ao-khoac-bomber-olive",
        fallbackNameVi: "Áo Khoác Bomber Olive",
        fallbackNameEn: "Olive Twill Bomber",
        fallbackPrice: 699000,
        fallbackThumb: PRODUCT_MEDIA_MAP["ao-khoac-bomber-olive"],
        studioBg: "linear-gradient(90deg, #ede8db 0%, #ede8db 24%, #ebe7db 76%, #ebe7db 100%)",
        defaultSize: "L",
        defaultColor: "Olive",
      },
      {
        slug: "ao-thun-heavyweight-den",
        fallbackNameVi: "Áo Thun Heavyweight Đen",
        fallbackNameEn: "240 GSM Black Tee",
        fallbackPrice: 249000,
        fallbackThumb: PRODUCT_MEDIA_MAP["ao-thun-heavyweight-den"],
        studioBg: "linear-gradient(90deg, #eff0eb 0%, #eff0eb 24%, #e3e4de 76%, #e3e4de 100%)",
        defaultSize: "L",
        defaultColor: "Đen",
      },
    ],
  },
  {
    id: "look-05",
    number: "05",
    modelSrc: "/media/runway/look-05.webp",
    subtitleVi: "French Terry & Túi Canvas",
    subtitleEn: "Heather Charcoal Terry",
    pieces: [
      {
        slug: "sweatshirt-french-terry",
        fallbackNameVi: "Sweatshirt French Terry",
        fallbackNameEn: "French Terry Sweatshirt",
        fallbackPrice: 399000,
        fallbackThumb: PRODUCT_MEDIA_MAP["sweatshirt-french-terry"],
        studioBg: "linear-gradient(90deg, #edede3 0%, #edede3 24%, #e0dcd0 76%, #e0dcd0 100%)",
        defaultSize: "L",
        defaultColor: "Xám Than",
      },
      {
        slug: "tui-tote-daily",
        fallbackNameVi: "Túi Tote Daily",
        fallbackNameEn: "Atelier Canvas Tote",
        fallbackPrice: 249000,
        fallbackThumb: PRODUCT_MEDIA_MAP["tui-tote-daily"],
        studioBg: "linear-gradient(90deg, #e5e1d5 0%, #e5e1d5 24%, #f3efe4 76%, #f3efe4 100%)",
        defaultSize: "ONE SIZE",
        defaultColor: "Đen",
      },
    ],
  },
  {
    id: "look-06",
    number: "06",
    modelSrc: "/media/runway/look-06.webp",
    subtitleVi: "Layering Hoodie & Polo Trắng",
    subtitleEn: "Ivory Piqué Layering",
    pieces: [
      {
        slug: "hoodie-zip-oversize",
        fallbackNameVi: "Hoodie Zip Oversize",
        fallbackNameEn: "Charcoal Zip Hoodie",
        fallbackPrice: 549000,
        fallbackThumb: PRODUCT_MEDIA_MAP["hoodie-zip-oversize"],
        studioBg: "linear-gradient(90deg, #eaebe5 0%, #eaebe5 100%)",
        defaultSize: "L",
        defaultColor: "Xám Than",
      },
      {
        slug: "polo-aircool-trang",
        fallbackNameVi: "Polo AirCool Trắng",
        fallbackNameEn: "Ivory AirCool Polo",
        fallbackPrice: 359000,
        fallbackThumb: PRODUCT_MEDIA_MAP["polo-aircool-trang"],
        studioBg: "linear-gradient(90deg, #b4aa99 0%, #b4aa99 24%, #bab2a2 76%, #bab2a2 100%)",
        defaultSize: "L",
        defaultColor: "Trắng",
      },
    ],
  },
];

// 5 Visible 3D Perspective Runway Slots (slot 0 = front hero -> slot 4 = misty rear horizon)
const DESKTOP_SLOTS = [
  { leftPct: 31, bottomPct: 5, scale: 1.0, opacity: 1, blurPx: 0, zIndex: 35 },
  { leftPct: 58, bottomPct: 12.5, scale: 0.72, opacity: 0.94, blurPx: 0.4, zIndex: 28 },
  { leftPct: 73.5, bottomPct: 18.5, scale: 0.54, opacity: 0.78, blurPx: 1.4, zIndex: 22 },
  { leftPct: 84.5, bottomPct: 23.5, scale: 0.4, opacity: 0.5, blurPx: 3.0, zIndex: 16 },
  { leftPct: 92.5, bottomPct: 27.5, scale: 0.3, opacity: 0.24, blurPx: 5.2, zIndex: 10 },
] as const;

const MOBILE_SLOTS = [
  { leftPct: 38, bottomPct: 21, scale: 1.0, opacity: 1, blurPx: 0, zIndex: 35 },
  { leftPct: 79, bottomPct: 26, scale: 0.66, opacity: 0.84, blurPx: 0.8, zIndex: 28 },
  { leftPct: 106, bottomPct: 30, scale: 0.48, opacity: 0.34, blurPx: 2.5, zIndex: 22 },
  { leftPct: 118, bottomPct: 32, scale: 0.36, opacity: 0, blurPx: 4, zIndex: 16 },
  { leftPct: 124, bottomPct: 34, scale: 0.28, opacity: 0, blurPx: 5, zIndex: 10 },
] as const;

const VISIBLE_SLOTS = 5;
const AUTO_WALK_MS = 5200;
const RUNWAY_EASE = [0.22, 1, 0.36, 1] as const;

// Continuous vertical scroll reel (no blink/fade — slides smoothly up on next, down on prev)
const sidebarReelVariants: Variants = {
  enter: (dir: number) => ({
    y: dir >= 0 ? "100%" : "-100%",
  }),
  center: {
    y: "0%",
  },
  exit: (dir: number) => ({
    y: dir >= 0 ? "-100%" : "100%",
  }),
};

// Monotonic 3D runway model entrance/exit: NEVER flies across the stage!
// Forward: new rear model softly fades in from the horizon mist; front model strides gently off left.
// Backward: front model steps back in from left; rear model softly fades into horizon mist.
const runwayModelVariants: Variants = {
  initial: (custom: { dir: number; isDesktop: boolean }) =>
    custom.dir >= 0
      ? {
          x: "-50%",
          left: custom.isDesktop ? "97%" : "128%",
          bottom: "30.5%",
          scale: 0.22,
          opacity: 0,
          filter: "blur(8px)",
          zIndex: 5,
        }
      : {
          x: "-50%",
          left: custom.isDesktop ? "-10%" : "-18%",
          bottom: "1%",
          scale: 1.12,
          opacity: 0,
          filter: "blur(2.5px)",
          zIndex: 40,
        },
  exit: (custom: { dir: number; isDesktop: boolean }) =>
    custom.dir >= 0
      ? {
          x: "-50%",
          left: custom.isDesktop ? "-10%" : "-18%",
          bottom: "1%",
          scale: 1.12,
          opacity: 0,
          filter: "blur(2.5px)",
          zIndex: 40,
        }
      : {
          x: "-50%",
          left: custom.isDesktop ? "97%" : "128%",
          bottom: "30.5%",
          scale: 0.22,
          opacity: 0,
          filter: "blur(8px)",
          zIndex: 5,
        },
};

export function NaiadeCinemaStage({ products, runwayLooks }: NaiadeCinemaStageProps) {
  const locale = useLocale();
  const tDetail = useTranslations("productDetail");
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const openCartDrawer = useUiStore((s) => s.openCartDrawer);
  const openQuickView = useUiStore((s) => s.openQuickView);
  const { addCartItem } = useCartMutations();

  const looks: RunwayLookDef[] = useMemo(() => {
    if (!runwayLooks || runwayLooks.length === 0) return RUNWAY_LOOKS;
    return runwayLooks.map((lk, idx) => {
      const p1 = lk.piece1Product;
      const p2 = lk.piece2Product ?? lk.piece1Product;
      const toPiece = (p: ProductCardData, bg?: string | null): LookPieceDef => {
        const base = Number(p.basePrice ?? p.price ?? 399000);
        const sale = p.salePrice === null || p.salePrice === undefined ? null : Number(p.salePrice);
        return {
          slug: p.slug,
          fallbackNameVi: p.name,
          fallbackNameEn: localizeProductName(p.slug, p.name, "en"),
          fallbackPrice: sale && sale < base ? sale : base,
          fallbackThumb: resolveProductImage(p.thumbnail, p.slug),
          studioBg:
            bg ||
            "linear-gradient(90deg, #ede9e0 0%, #ede9e0 24%, #e2ddd2 76%, #e2ddd2 100%)",
          defaultSize: p.variants?.[0]?.size ?? "L",
          defaultColor: p.variants?.[0]?.color ?? "Đen",
        };
      };
      return {
        id: lk.id || `look-${idx + 1}`,
        number: lk.lookNumber || String(idx + 1).padStart(2, "0"),
        modelSrc: lk.modelSrc,
        subtitleVi: lk.subtitleVi,
        subtitleEn: lk.subtitleEn,
        pieces: [
          toPiece(p1, lk.piece1StudioBg),
          toPiece(p2, lk.piece2StudioBg),
        ],
      };
    });
  }, [runwayLooks]);

  const total = looks.length;
  const stageRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    moved: false,
  });

  // Monotonic step counter (never wraps mod 6!) so keys stay unique & models NEVER jump front-to-back!
  const [navState, setNavState] = useState<{ step: number; dir: number }>({
    step: 0,
    dir: 1,
  });
  const [mounted, setMounted] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const [isInView, setIsInView] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [savedSlugs, setSavedSlugs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Gentle automatic parade (silently pauses when hovered, offscreen, or reduced motion)
  useEffect(() => {
    if (!isInView || isHovered || reducedMotion) return;
    const id = window.setInterval(() => {
      setNavState((prev) => ({ step: prev.step + 1, dir: 1 }));
    }, AUTO_WALK_MS);
    return () => window.clearInterval(id);
  }, [isInView, isHovered, reducedMotion]);

  // Keyboard ArrowLeft / ArrowRight gliding when hovered or focused inside the runway stage
  useEffect(() => {
    if (!isHovered) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setNavState((prev) => ({ step: prev.step + 1, dir: 1 }));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setNavState((prev) => ({ step: prev.step - 1, dir: -1 }));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isHovered]);

  const productBySlug = useMemo(() => {
    const map = new Map<string, ProductCardData>();
    for (const p of products) {
      map.set(p.slug, p);
    }
    if (runwayLooks) {
      for (const lk of runwayLooks) {
        if (lk.piece1Product) map.set(lk.piece1Product.slug, lk.piece1Product);
        if (lk.piece2Product) map.set(lk.piece2Product.slug, lk.piece2Product);
      }
    }
    return map;
  }, [products, runwayLooks]);

  const activeLookIdx = ((navState.step % total) + total) % total;
  const currentLook = looks[activeLookIdx] ?? looks[0];

  const resolvedPieces = useMemo(
    () =>
      currentLook.pieces.map((piece) => {
        const live = productBySlug.get(piece.slug);
        const base = Number(live?.basePrice ?? live?.price ?? piece.fallbackPrice);
        const sale =
          live?.salePrice === null || live?.salePrice === undefined
            ? null
            : Number(live.salePrice);
        const price = sale && sale < base ? sale : base;
        const name = localizeProductName(
          piece.slug,
          locale === "en" ? piece.fallbackNameEn : live?.name ?? piece.fallbackNameVi,
          locale
        );
        const thumb = resolveProductImage(
          live?.thumbnail ?? live?.image ?? piece.fallbackThumb,
          piece.slug
        );
        return {
          ...piece,
          product: live ?? null,
          name,
          price,
          thumb,
        };
      }),
    [currentLook, productBySlug, locale]
  );

  const stepBy = (delta: number) => {
    if (delta === 0) return;
    setNavState((prev) => ({
      step: prev.step + delta,
      dir: delta > 0 ? 1 : -1,
    }));
  };

  const jumpToLook = (targetIdx: number) => {
    const forwardDist = ((targetIdx - activeLookIdx) % total + total) % total;
    if (forwardDist === 0) return;
    const backwardDist = total - forwardDist;
    if (forwardDist <= backwardDist) {
      stepBy(forwardDist);
    } else {
      stepBy(-backwardDist);
    }
  };

  const handleQuickAddPiece = (piece: (typeof resolvedPieces)[number]) => {
    const prod = piece.product;
    if (prod?.variants && prod.variants.length > 0) {
      const variant =
        prod.variants.find(
          (v) => v.id && v.size === piece.defaultSize && (v.stock ?? 0) > 0
        ) ?? prod.variants.find((v) => v.id && (v.stock ?? 0) > 0);

      if (variant?.id) {
        const item: LocalCartItem = {
          variantId: variant.id,
          productId: prod.id,
          productName: piece.name,
          productSlug: piece.slug,
          thumbnail: piece.thumb,
          size: variant.size ?? piece.defaultSize,
          color: variant.color ?? piece.defaultColor,
          price: Number(variant.price ?? piece.price),
          quantity: 1,
          maxStock: variant.stock ?? 10,
        };

        if (useAuthStore.getState().isAuthenticated) {
          addCartItem.mutate(item);
        } else {
          useCartStore.getState().addItem(item);
        }

        trackAddToCart(item);
        toast.success(tDetail("added"), {
          description: `${piece.name} · ${item.size}`,
        });
        openCartDrawer();
        return;
      }
    }

    openQuickView(piece.slug);
  };

  const toggleSavePiece = (slug: string, name: string) => {
    setSavedSlugs((prev) => {
      const next = !prev[slug];
      toast.success(
        next
          ? locale === "en"
            ? `Saved ${name}`
            : `Đã lưu ${name}`
          : locale === "en"
            ? `Removed ${name}`
            : `Đã bỏ lưu ${name}`
      );
      return { ...prev, [slug]: next };
    });
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button > 0) return;
    if ((e.target as HTMLElement)?.closest("button, a")) return;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      moved: false,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 42) {
      d.moved = true;
      d.startX = e.clientX;
      stepBy(dx < 0 ? 1 : -1);
    }
  };

  const handleStagePointerEnd = () => {
    dragRef.current.active = false;
    dragRef.current.pointerId = null;
  };

  const isDark = mounted && theme === "dark";
  const slots = isDesktop ? DESKTOP_SLOTS : MOBILE_SLOTS;
  const leadPiece = resolvedPieces[0];
  const transitionDuration = reducedMotion ? 0.2 : 0.82;

  // Build the 5 visible virtual runway models cleanly ordered by monotonic virtualIndex
  const visibleCount = Math.min(VISIBLE_SLOTS, Math.max(1, total));
  const visibleModels = Array.from({ length: visibleCount }, (_, slotIdx) => {
    const virtualIdx = navState.step + slotIdx;
    const lookIdx = ((virtualIdx % total) + total) % total;
    return {
      virtualIdx,
      slotIdx,
      look: looks[lookIdx],
    };
  });

  return (
    <section
      ref={stageRef}
      aria-labelledby="naiade-cinema-heading"
      className="relative w-full border-b border-line bg-canvas text-fg"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="grid grid-cols-1 lg:h-[88svh] lg:min-h-[650px] lg:max-h-[860px] lg:grid-cols-[276px_1fr] xl:grid-cols-[296px_1fr]">
        {/* LEFT COLUMN: Continuous Vertical Scrolling Reel (always 2 full-bleed edge-to-edge pieces, scrolls smoothly UP with zero flash!) */}
        <aside
          aria-label={locale === "en" ? "Pieces in this look" : "Sản phẩm trong bộ phối này"}
          className="order-2 flex flex-col border-t border-line bg-canvas lg:order-1 lg:h-full lg:overflow-hidden lg:border-r lg:border-t-0"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-fg-muted">
              {locale === "en" ? "In This Look" : "Trong Bộ Phối Này"}
            </span>
            <span className="font-mono text-[10px] tabular-nums tracking-[0.2em] text-bronze">
              {locale === "en" ? "LOOK" : "BỘ"} {currentLook.number} / 0{total}
            </span>
          </div>

          {/* Viewport-locked Vertical Scroll Reel */}
          <div className="relative h-[300px] overflow-hidden sm:h-[320px] lg:h-auto lg:min-h-0 lg:flex-1">
            <AnimatePresence initial={false} custom={navState.dir}>
              <motion.div
                key={navState.step}
                custom={navState.dir}
                variants={sidebarReelVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  duration: transitionDuration,
                  ease: RUNWAY_EASE,
                }}
                className="absolute inset-0 grid h-full w-full grid-cols-2 divide-x divide-line border-b border-line bg-canvas lg:flex lg:flex-col lg:divide-x-0 lg:divide-y"
              >
                {resolvedPieces.map((piece) => {
                  const saved = Boolean(savedSlugs[piece.slug]);
                  return (
                    <div
                      key={`${navState.step}-${piece.slug}`}
                      className="group relative flex h-full min-h-0 flex-1 flex-col bg-canvas"
                    >
                      {/* Full-bleed edge-to-edge tonal studio backdrop (ZERO left/right white gap!) */}
                      <div
                        className={cn(
                          "relative w-full flex-1 overflow-hidden transition-[filter] duration-300",
                          isDark && "brightness-[0.9] contrast-[1.03]"
                        )}
                        style={{ background: piece.studioBg }}
                      >
                        <button
                          type="button"
                          onClick={() => toggleSavePiece(piece.slug, piece.name)}
                          aria-label={
                            locale === "en"
                              ? `Save ${piece.name}`
                              : `Yêu thích ${piece.name}`
                          }
                          aria-pressed={saved}
                          className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/75 text-[#0A0A0B] backdrop-blur-sm transition-opacity hover:opacity-75"
                        >
                          <Heart
                            className={cn(
                              "h-3.5 w-3.5 stroke-[1.6]",
                              saved && "fill-bronze text-bronze"
                            )}
                            aria-hidden="true"
                          />
                        </button>

                        <Link
                          href={`/products/${piece.slug}`}
                          className="relative flex h-full w-full items-center justify-center"
                        >
                          <div
                            className="relative aspect-[3/4] h-full max-w-full"
                            style={{
                              WebkitMaskImage:
                                "linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%)",
                              maskImage:
                                "linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%)",
                            }}
                          >
                            <Image
                              src={piece.thumb}
                              alt={piece.name}
                              fill
                              sizes="(max-width: 1024px) 50vw, 296px"
                              className="object-contain object-center transition-transform duration-500 ease-editorial [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                            />
                          </div>
                        </Link>
                      </div>

                      {/* Crisp Architectural Caption Bar */}
                      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-line bg-canvas px-4 py-3">
                        <Link href={`/products/${piece.slug}`} className="min-w-0 flex-1">
                          <p className="truncate font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-fg transition-colors group-hover:text-bronze">
                            {piece.name}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] tabular-nums text-fg-muted">
                            {formatPrice(piece.price)}
                          </p>
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleQuickAddPiece(piece)}
                          aria-label={`${locale === "en" ? "Add" : "Thêm nhanh"} ${piece.name}`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center text-fg-secondary transition-colors hover:text-fg"
                        >
                          <Plus className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </aside>

        {/* RIGHT STAGE: Odaline 3D Perspective Depth-of-Field Runway Parade */}
        <div
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerEnd}
          onPointerCancel={handleStagePointerEnd}
          className="relative order-1 min-h-[68svh] cursor-grab select-none overflow-hidden touch-pan-y active:cursor-grabbing sm:min-h-[76svh] lg:order-2 lg:h-full lg:min-h-0"
          style={{
            background: isDark
              ? "radial-gradient(68% 72% at 38% 46%, #1C1B1E 0%, #121215 54%, #0A0A0B 100%)"
              : "radial-gradient(68% 72% at 38% 46%, #FAF7F1 0%, #EFEAE0 56%, #E5DFD3 100%)",
          }}
        >
          {/* Subtle Architectural Studio Cyclorama Floor Horizon + Mobile Legibility Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%] sm:h-[26%]"
            style={{
              background: isDark
                ? "linear-gradient(180deg, transparent 0%, rgba(10, 10, 11, 0.72) 62%, rgba(10, 10, 11, 0.92) 100%)"
                : "linear-gradient(180deg, transparent 0%, rgba(238, 233, 223, 0.78) 62%, rgba(232, 226, 214, 0.94) 100%)",
            }}
          />

          {/* Top-Right Odaline Editorial Campaign Header */}
          <div className="pointer-events-none absolute right-5 top-6 z-40 max-w-[260px] text-right sm:right-10 sm:top-10 sm:max-w-[300px]">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-bronze">
              {locale === "en" ? "MAISON MINH TIEN" : "NHÀ MỐT MINH TIẾN"}
            </p>
            <h2
              id="naiade-cinema-heading"
              className="mt-1.5 font-display text-2xl font-normal uppercase tracking-[0.06em] text-fg sm:text-3xl lg:text-[34px]"
            >
              {locale === "en" ? "Autumn Winter 2026" : "Sàn Diễn 2026"}
            </h2>
            <p className="mt-2 hidden text-xs leading-relaxed text-fg-secondary sm:block">
              {locale === "en"
                ? "Tailored silhouettes gliding in architectural proportion — effortless poise from daylight atelier to evening."
                : "Phom dáng tối giản chuyển động nhịp nhàng theo chiều sâu ánh sáng — thanh lịch từ công sở đến tiệc tối."}
            </p>
          </div>

          {/* 3D Perspective Diagonal Runway Parade (Zero cross-screen jumping: front exits left, new rear softly fades in from horizon!) */}
          <div className="absolute inset-0">
            <AnimatePresence
              initial={false}
              custom={{ dir: navState.dir, isDesktop }}
            >
              {visibleModels.map(({ virtualIdx, slotIdx, look }) => {
                const slot = slots[slotIdx];
                const isClickableBack = slotIdx >= 1 && slotIdx <= 4;

                return (
                  <motion.div
                    key={virtualIdx}
                    custom={{ dir: navState.dir, isDesktop }}
                    variants={runwayModelVariants}
                    initial="initial"
                    animate={{
                      x: "-50%",
                      left: `${slot.leftPct}%`,
                      bottom: `${slot.bottomPct}%`,
                      scale: slot.scale,
                      opacity: slot.opacity,
                      filter: `blur(${slot.blurPx}px)`,
                      zIndex: slot.zIndex,
                    }}
                    exit="exit"
                    transition={{
                      duration: transitionDuration,
                      ease: RUNWAY_EASE,
                    }}
                    style={{
                      transformOrigin: "50% 100%",
                    }}
                    onClick={() => {
                      if (dragRef.current.moved) return;
                      if (isClickableBack) stepBy(slotIdx);
                    }}
                    className={cn(
                      "absolute will-change-transform",
                      "h-[68%] w-[44vh] max-w-[360px] sm:h-[85%] sm:w-[46vh] sm:max-w-[390px] lg:h-[86%]",
                      isClickableBack ? "cursor-pointer" : "pointer-events-none"
                    )}
                  >
                    {/* Soft Grounded Studio Floor Shadow Under Leather Shoes */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-[2.6%] left-1/2 h-[3.2%] w-[44%] -translate-x-1/2 rounded-full"
                      style={{
                        background: isDark
                          ? "radial-gradient(50% 50% at 50% 50%, rgba(0, 0, 0, 0.72) 0%, transparent 100%)"
                          : "radial-gradient(50% 50% at 50% 50%, rgba(36, 30, 22, 0.24) 0%, transparent 100%)",
                        filter: "blur(6px)",
                      }}
                    />

                    <Image
                      src={look.modelSrc}
                      alt={`Look ${look.number} — ${locale === "en" ? look.subtitleEn : look.subtitleVi}`}
                      fill
                      priority={slotIdx <= 1}
                      sizes="(max-width: 768px) 60vw, 390px"
                      draggable={false}
                      className="pointer-events-none select-none object-contain object-bottom"
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Minimal Circular Glide Arrows (bottom-left on < sm mobile to never collide with signature; dead-center flush at bottom edge on sm+/desktop) */}
          <div className="absolute bottom-4 left-4 z-40 flex items-center gap-2 sm:bottom-5 sm:left-1/2 sm:-translate-x-1/2">
            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label={locale === "en" ? "Previous look" : "Bộ phối trước"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-canvas/85 text-fg backdrop-blur-sm transition-[border-color,transform,opacity] duration-200 hover:border-fg active:scale-95"
            >
              <ChevronLeft className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label={locale === "en" ? "Next look" : "Bộ phối tiếp theo"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-canvas/85 text-fg backdrop-blur-sm transition-[border-color,transform,opacity] duration-200 hover:border-fg active:scale-95"
            >
              <ChevronRight className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
            </button>
          </div>

          {/* Bottom-Right Odaline Look Signature + Shop The Look CTA */}
          <div className="absolute bottom-4 right-4 z-40 max-w-[58%] text-right sm:bottom-9 sm:right-10 sm:max-w-none">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentLook.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
              >
                <p className="truncate font-display text-sm italic text-fg-secondary sm:text-xl">
                  {locale === "en" ? currentLook.subtitleEn : currentLook.subtitleVi}
                </p>
                <p className="mt-0.5 font-display text-2xl font-normal uppercase tracking-[0.12em] text-fg tabular-nums sm:text-4xl sm:tracking-[0.14em]">
                  {locale === "en" ? "LOOK" : "BỘ PHỐI"} {currentLook.number}
                </p>
              </motion.div>
            </AnimatePresence>

            {leadPiece && (
              <div className="mt-1.5 flex items-center justify-end gap-4 sm:mt-2.5">
                <button
                  type="button"
                  onClick={() => openQuickView(leadPiece.slug)}
                  className="luxury-link min-h-[34px] font-mono text-[10px] uppercase tracking-[0.16em] sm:min-h-[36px] sm:text-[11px] sm:tracking-[0.2em]"
                >
                  {locale === "en" ? "Shop The Look" : "Mua Trọn Bộ Này"}
                </button>
              </div>
            )}

            {/* Minimal Hairline Look Indicator Strip */}
            <div
              role="tablist"
              aria-label={locale === "en" ? "Runway looks" : "Chọn bộ trình diễn"}
              className="mt-1.5 flex items-center justify-end gap-1 sm:mt-3 sm:gap-1.5"
            >
              {looks.map((look, idx) => {
                const active = idx === activeLookIdx;
                return (
                  <button
                    key={look.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Look ${look.number}`}
                    onClick={() => jumpToLook(idx)}
                    className="flex h-6 items-center px-0.5"
                  >
                    <span
                      className={cn(
                        "block h-[1.5px] transition-[width,background-color] duration-300",
                        active ? "w-7 bg-fg" : "w-3 bg-line-strong hover:bg-fg-muted"
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ShoppingBag, Sparkles } from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import type { ProductCardData } from "@/components/product/product-card";
import { useCartMutations } from "@/hooks/use-cart-mutations";
import { trackAddToCart } from "@/lib/analytics";
import { cn, formatPrice } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useCartStore, type LocalCartItem } from "@/stores/cart-store";
import { useUiStore } from "@/stores/ui-store";

interface CompanionPiece {
  slug: string;
  nameVi: string;
  nameEn: string;
  thumbnail: string;
  price: number;
  sizes: string[];
  defaultSize: string;
  color: string;
}

const COMPANION_CATALOG: CompanionPiece[] = [
  {
    slug: "quan-wide-leg-den",
    nameVi: "Quần Wide-Leg Đen",
    nameEn: "Black Wide-Leg Trousers",
    thumbnail: "/media/pants-wide.png",
    price: 489000,
    sizes: ["S", "M", "L", "XL"],
    defaultSize: "L",
    color: "Đen",
  },
  {
    slug: "ao-khoac-bomber-olive",
    nameVi: "Áo Khoác Bomber Olive",
    nameEn: "Olive Tailored Bomber",
    thumbnail: "/media/bomber-olive.png",
    price: 699000,
    sizes: ["M", "L", "XL"],
    defaultSize: "L",
    color: "Olive",
  },
  {
    slug: "tui-tote-daily",
    nameVi: "Túi Tote Daily",
    nameEn: "Daily Atelier Tote",
    thumbnail: "/media/tote-daily.png",
    price: 249000,
    sizes: ["ONE SIZE"],
    defaultSize: "ONE SIZE",
    color: "Đen",
  },
  {
    slug: "mu-bucket-canvas",
    nameVi: "Mũ Bucket Canvas",
    nameEn: "Canvas Bucket Hat",
    thumbnail: "/media/bucket-canvas.png",
    price: 189000,
    sizes: ["ONE SIZE"],
    defaultSize: "ONE SIZE",
    color: "Đen",
  },
];

const BUNDLE_DISCOUNT_RATE = 0.1;

export interface CompleteTheLookLeadItem {
  slug: string;
  title: string;
  cutoutSrc: string;
  price: number;
  sizes: string[];
  colors: string[];
  product: ProductCardData;
}

interface CompleteTheLookPanelProps {
  leadItem: CompleteTheLookLeadItem;
  selectedLeadSize: string;
  selectedLeadColor: string | null;
  onLeadSizeChange: (size: string) => void;
  onCloseModal: () => void;
}

export function CompleteTheLookPanel({
  leadItem,
  selectedLeadSize,
  selectedLeadColor,
  onLeadSizeChange,
  onCloseModal,
}: CompleteTheLookPanelProps) {
  const locale = useLocale();
  const reducedMotion = useReducedMotion();
  const { addCartItem } = useCartMutations();
  const openCartDrawer = useUiStore((s) => s.openCartDrawer);

  const companions = useMemo(
    () => COMPANION_CATALOG.filter((piece) => piece.slug !== leadItem.slug),
    [leadItem.slug]
  );

  const [checkedSlugs, setCheckedSlugs] = useState<Record<string, boolean>>(() =>
    companions.reduce<Record<string, boolean>>((acc, item) => {
      acc[item.slug] = true;
      return acc;
    }, {})
  );

  const [companionSizes, setCompanionSizes] = useState<Record<string, string>>(() =>
    companions.reduce<Record<string, string>>((acc, item) => {
      acc[item.slug] = item.defaultSize;
      return acc;
    }, {})
  );

  const [addingLook, setAddingLook] = useState(false);

  const activeCompanions = companions.filter((c) => checkedSlugs[c.slug]);
  const selectedCount = 1 + activeCompanions.length;
  const subtotal =
    leadItem.price + activeCompanions.reduce((sum, item) => sum + item.price, 0);
  const qualifiesBundleDiscount = selectedCount >= 2;
  const discountAmount = qualifiesBundleDiscount
    ? Math.round(subtotal * BUNDLE_DISCOUNT_RATE)
    : 0;
  const total = subtotal - discountAmount;

  const toggleCompanion = (slug: string) => {
    setCheckedSlugs((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const handleAddLookToCart = () => {
    if (addingLook) return;
    setAddingLook(true);

    const isAuth = useAuthStore.getState().isAuthenticated;
    const p = leadItem.product;
    const leadVariant =
      p.variants?.find(
        (v) =>
          v.id &&
          v.size === selectedLeadSize &&
          (selectedLeadColor ? v.color === selectedLeadColor : true) &&
          (v.stock ?? 0) > 0
      ) ??
      p.variants?.find(
        (v) => v.id && v.size === selectedLeadSize && (v.stock ?? 0) > 0
      ) ??
      p.variants?.find((v) => v.id && (v.stock ?? 0) > 0);

    const leadCartItem: LocalCartItem = {
      variantId: leadVariant?.id ?? `rack-${leadItem.slug}-${selectedLeadSize}`,
      productId: p.id,
      productName: leadItem.title,
      productSlug: leadItem.slug,
      thumbnail: leadItem.cutoutSrc,
      size: leadVariant?.size ?? selectedLeadSize,
      color: leadVariant?.color ?? selectedLeadColor ?? leadItem.colors[0] ?? "",
      price: Number(leadVariant?.price ?? leadItem.price),
      quantity: 1,
      maxStock: leadVariant?.stock ?? 10,
    };

    if (isAuth && leadVariant?.id) {
      addCartItem.mutate(leadCartItem);
    } else {
      useCartStore.getState().addItem(leadCartItem);
    }
    trackAddToCart(leadCartItem);

    activeCompanions.forEach((comp) => {
      const size = companionSizes[comp.slug] ?? comp.defaultSize;
      const compItem: LocalCartItem = {
        variantId: `look-${comp.slug}-${size}`,
        productId: comp.slug,
        productName: locale === "en" ? comp.nameEn : comp.nameVi,
        productSlug: comp.slug,
        thumbnail: comp.thumbnail,
        size,
        color: comp.color,
        price: comp.price,
        quantity: 1,
        maxStock: 10,
      };
      useCartStore.getState().addItem(compItem);
      trackAddToCart(compItem);
    });

    toast.success(
      locale === "en"
        ? `Added ${selectedCount}-piece Look to bag`
        : `Đã thêm trọn bộ ${selectedCount} món vào túi`,
      {
        description: qualifiesBundleDiscount
          ? locale === "en"
            ? "Maison -10% ensemble privilege applied"
            : "Đã áp dụng ưu đãi trọn bộ Maison -10%"
          : undefined,
      }
    );

    window.setTimeout(() => {
      setAddingLook(false);
      onCloseModal();
      openCartDrawer();
    }, 180);
  };

  return (
    <div
      data-testid="complete-the-look-panel"
      className="grid grid-cols-1 items-start gap-6 md:grid-cols-[0.95fr_1.05fr] md:gap-8"
    >
      {/* Left: Architectural Editorial Lookbook Flat-Lay Mirror */}
      <div className="rounded-[2px] border border-line bg-elevated/80 p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between border-b border-line pb-2.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
            MAISON MIRROR · LOOK {String(selectedCount).padStart(2, "0")} PIECES
          </span>
          {qualifiesBundleDiscount && (
            <span className="rounded-[2px] border border-bronze/40 bg-bronze/10 px-2 py-0.5 font-mono text-[10px] font-medium text-bronze">
              -10% PRIVILEGE
            </span>
          )}
        </div>

        {/* Centerpiece Lifted Cutout */}
        <div className="relative mx-auto aspect-[10/13] w-40 sm:w-44">
          <Image
            src={leadItem.cutoutSrc}
            alt={leadItem.title}
            fill
            sizes="(min-width: 768px) 180px, 45vw"
            className="object-contain object-top"
            style={{
              filter: "drop-shadow(0 18px 24px rgba(10, 10, 11, 0.24))",
            }}
          />
        </div>

        {/* Companion Flat-Lay Grid */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-2">
          <AnimatePresence initial={false}>
            {activeCompanions.map((comp) => (
              <motion.div
                key={comp.slug}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-2 rounded-[2px] border border-line bg-surface p-1.5"
              >
                <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-[2px] bg-elevated">
                  <Image
                    src={comp.thumbnail}
                    alt={locale === "en" ? comp.nameEn : comp.nameVi}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-fg">
                    {locale === "en" ? comp.nameEn : comp.nameVi}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] tabular-nums text-fg-muted">
                    {companionSizes[comp.slug] ?? comp.defaultSize} · {formatPrice(comp.price)}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Right: Toggleable Ensemble Checklist + Pricing */}
      <div className="flex flex-col gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
            {locale === "en" ? "Curated Maison Ensemble" : "Bản Phối Độc Quyền Maison"}
          </p>
          <h4 className="mt-0.5 font-display text-2xl font-medium text-fg">
            {locale === "en" ? "Complete The Look" : "Phối Trọn Bộ Look"}
          </h4>
        </div>

        <div className="space-y-2">
          {/* Required Lead Garment Row */}
          <div className="rounded-[2px] border border-bronze/50 bg-elevated p-2.5">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] bg-cta text-cta-fg"
              >
                <Check className="h-3.5 w-3.5" />
              </span>
              <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-[2px] bg-surface">
                <Image
                  src={leadItem.cutoutSrc}
                  alt={leadItem.title}
                  fill
                  sizes="40px"
                  className="object-contain object-top"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-medium text-fg">{leadItem.title}</p>
                  <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-fg">
                    {formatPrice(leadItem.price)}
                  </span>
                </div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-bronze">
                  {locale === "en" ? "Centerpiece · Required" : "Thiết kế chính · Bắt buộc"}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {leadItem.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => onLeadSizeChange(size)}
                      aria-pressed={selectedLeadSize === size}
                      className={cn(
                        "min-h-[30px] min-w-[2.2rem] rounded-[2px] border px-2 font-mono text-[10px] font-semibold transition-colors",
                        selectedLeadSize === size
                          ? "border-cta bg-cta text-cta-fg"
                          : "border-line bg-surface text-fg hover:border-line-strong"
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Toggleable Companion Rows */}
          {companions.map((comp) => {
            const checked = Boolean(checkedSlugs[comp.slug]);
            const currentSize = companionSizes[comp.slug] ?? comp.defaultSize;
            const title = locale === "en" ? comp.nameEn : comp.nameVi;
            return (
              <div
                key={comp.slug}
                className={cn(
                  "rounded-[2px] border p-2.5 transition-colors",
                  checked
                    ? "border-line-strong bg-surface"
                    : "border-line bg-elevated/50 opacity-75"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleCompanion(comp.slug)}
                    aria-pressed={checked}
                    aria-label={title}
                    className={cn(
                      "flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] border transition-colors",
                      checked
                        ? "border-cta bg-cta text-cta-fg"
                        : "border-line bg-elevated text-transparent hover:border-line-strong"
                    )}
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-[2px] bg-elevated">
                    <Image
                      src={comp.thumbnail}
                      alt={title}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-fg">{title}</p>
                      <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-fg">
                        {formatPrice(comp.price)}
                      </span>
                    </div>

                    {checked && comp.sizes.length > 1 ? (
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {comp.sizes.map((size) => (
                          <button
                            key={size}
                            type="button"
                            onClick={() =>
                              setCompanionSizes((prev) => ({
                                ...prev,
                                [comp.slug]: size,
                              }))
                            }
                            aria-pressed={currentSize === size}
                            className={cn(
                              "min-h-[30px] min-w-[2.1rem] rounded-[2px] border px-2 font-mono text-[10px] font-semibold transition-colors",
                              currentSize === size
                                ? "border-cta bg-cta text-cta-fg"
                                : "border-line bg-elevated text-fg hover:border-line-strong"
                            )}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-0.5 font-mono text-[10px] text-fg-muted">
                        {comp.color} · {currentSize}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary & Bundle Privilege */}
        <div className="space-y-1.5 border-t border-line pt-2.5 font-mono text-xs tabular-nums">
          <div className="flex items-center justify-between text-fg-secondary">
            <span>
              {locale === "en"
                ? `Subtotal (${selectedCount} items)`
                : `Tạm tính (${selectedCount} sản phẩm)`}
            </span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <div className="flex items-center justify-between text-bronze">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {locale === "en"
                ? "Maison Look Privilege (-10%)"
                : "Ưu đãi trọn bộ Maison -10%"}
            </span>
            <span>
              {qualifiesBundleDiscount ? `-${formatPrice(discountAmount)}` : formatPrice(0)}
            </span>
          </div>

          <div className="flex items-baseline justify-between border-t border-line pt-2 text-fg">
            <span className="uppercase tracking-wider">
              {locale === "en" ? "Ensemble Total" : "Tổng trọn bộ"}
            </span>
            <span className="text-xl font-semibold">{formatPrice(total)}</span>
          </div>
        </div>

        <button
          type="button"
          data-testid="complete-look-add-all"
          onClick={handleAddLookToCart}
          disabled={addingLook}
          className="btn-primary min-h-[48px] w-full gap-2"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>
            {locale === "en"
              ? `Add ${selectedCount}-Piece Look to Bag`
              : `Thêm trọn bộ Look vào túi (${selectedCount})`}
          </span>
        </button>
      </div>
    </div>
  );
}

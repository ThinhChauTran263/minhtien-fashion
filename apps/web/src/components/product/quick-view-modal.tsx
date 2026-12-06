"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";
import { productApi } from "@/lib/api";
import {
  localizeColorName,
  localizeProductName,
  localizeProductShortDesc,
} from "@/lib/catalog-i18n";
import { resolveProductImage } from "@/lib/catalog-media";
import { toNumber } from "@/lib/customer-utils";
import { cn, formatPrice } from "@/lib/utils";
import { trackAddToCart } from "@/lib/analytics";
import { useCartMutations } from "@/hooks/use-cart-mutations";
import { useAuthStore } from "@/stores/auth-store";
import { useCartStore, type LocalCartItem } from "@/stores/cart-store";
import { useUiStore } from "@/stores/ui-store";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { resolveColorHex } from "./product-card";

interface QuickViewVariant {
  id: string;
  size: string;
  color: string;
  colorHex?: string;
  stock: number;
  price?: string | number | null;
  images?: string[];
}

interface QuickViewProduct {
  id: string;
  slug: string;
  name: string;
  shortDesc?: string | null;
  material?: string | null;
  thumbnail: string;
  images?: string[];
  basePrice: string | number;
  salePrice?: string | number | null;
  variants: QuickViewVariant[];
}

export function QuickViewModal() {
  const locale = useLocale();
  const tDetail = useTranslations("productDetail");
  const slug = useUiStore((s) => s.quickViewSlug);
  const closeQuickView = useUiStore((s) => s.closeQuickView);
  const openCartDrawer = useUiStore((s) => s.openCartDrawer);
  const { addCartItem } = useCartMutations();

  const { data: product, isLoading } = useQuery<QuickViewProduct | null>({
    queryKey: ["quick-view", slug],
    queryFn: async () => {
      if (!slug) return null;
      const res = await productApi.getBySlug(slug);
      return (res.data?.data ?? res.data) as QuickViewProduct;
    },
    enabled: Boolean(slug),
  });

  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!product?.variants?.length) {
      setSelectedColor(null);
      setSelectedSize(null);
      return;
    }
    const first = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
    setSelectedColor(first.color);
    setSelectedSize(first.size);
    setAdded(false);
  }, [product]);

  const colors = useMemo(
    () => Array.from(new Set(product?.variants?.map((v) => v.color) ?? [])),
    [product]
  );

  const availableSizes = useMemo(() => {
    if (!product?.variants?.length) return [];
    if (!selectedColor) return product.variants;
    return product.variants.filter((v) => v.color === selectedColor);
  }, [product, selectedColor]);

  const selectedVariant = product?.variants?.find(
    (v) => v.color === selectedColor && v.size === selectedSize
  );

  const basePrice = toNumber(product?.basePrice);
  const salePrice = product?.salePrice != null ? toNumber(product.salePrice) : null;
  const hasSale = Boolean(salePrice && basePrice > 0 && salePrice < basePrice);
  const activePrice = toNumber(selectedVariant?.price ?? salePrice ?? basePrice);

  const imageSrc = resolveProductImage(
    selectedVariant?.images?.[0] ?? product?.thumbnail,
    product?.slug ?? slug
  );
  const displayName = product
    ? localizeProductName(product.slug, product.name, locale)
    : "";
  const displayShortDesc = product
    ? localizeProductShortDesc(product.slug, product.shortDesc, locale)
    : "";

  const handleAdd = () => {
    if (!product || !selectedVariant || selectedVariant.stock <= 0) return;

    const item: LocalCartItem = {
      variantId: selectedVariant.id,
      productId: product.id,
      productName: displayName,
      productSlug: product.slug,
      thumbnail: imageSrc,
      size: selectedVariant.size,
      color: selectedVariant.color,
      price: activePrice,
      quantity: 1,
      maxStock: selectedVariant.stock,
    };

    if (useAuthStore.getState().isAuthenticated) {
      addCartItem.mutate(item);
    } else {
      useCartStore.getState().addItem(item);
    }

    trackAddToCart(item);
    setAdded(true);
    toast.success(tDetail("added"), {
      description: `${localizeColorName(selectedVariant.color, locale)} / ${selectedVariant.size}`,
    });
    window.setTimeout(() => {
      closeQuickView();
      openCartDrawer();
    }, 180);
  };

  return (
    <Modal
      open={Boolean(slug)}
      onOpenChange={(open) => {
        if (!open) closeQuickView();
      }}
      size="lg"
    >
      {isLoading || !product ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Skeleton className="aspect-[3/4] w-full rounded-[2px]" />
          <div className="space-y-4">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-9 w-4/5" />
            <Skeleton className="h-7 w-1/2" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-[0.95fr_1.05fr]">
          <div className="relative aspect-[3/4] overflow-hidden rounded-[2px] border border-line bg-elevated">
            <Image
              src={imageSrc}
              alt={displayName}
              fill
              sizes="(max-width: 640px) 90vw, 360px"
              className="object-cover"
            />
            {hasSale && (
              <span className="absolute left-3 top-3 rounded-[2px] bg-cta px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-cta-fg">
                -{Math.round(((basePrice - salePrice!) / basePrice) * 100)}%
              </span>
            )}
          </div>

          <div className="flex flex-col justify-between gap-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-bronze">
                {locale === "en" ? "Atelier Quick View" : "Chọn Nhanh"}
              </p>
              <h2 className="mt-2 font-display text-2xl font-medium leading-tight text-fg sm:text-3xl">
                {displayName}
              </h2>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="font-mono text-xl font-semibold tabular-nums text-fg">
                  {formatPrice(activePrice)}
                </span>
                {hasSale && (
                  <span className="font-mono text-sm tabular-nums text-fg-muted line-through">
                    {formatPrice(basePrice)}
                  </span>
                )}
              </div>

              {displayShortDesc && (
                <p className="mt-3 line-clamp-2 text-sm text-fg-secondary">{displayShortDesc}</p>
              )}

              {/* Colors */}
              {colors.length > 0 && (
                <div className="mt-5">
                  <p className="mb-2 font-mono text-xs uppercase tracking-wider text-fg-secondary">
                    {tDetail("colorLabel")}:{" "}
                    <span className="text-fg">{localizeColorName(selectedColor, locale)}</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {colors.map((color) => {
                      const hex = product.variants.find((v) => v.color === color)?.colorHex;
                      const active = selectedColor === color;
                      const colorLabel = localizeColorName(color, locale);
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => {
                            setSelectedColor(color);
                            const firstAvail = product.variants.find(
                              (v) => v.color === color && v.stock > 0
                            );
                            setSelectedSize(firstAvail?.size ?? null);
                          }}
                          aria-label={colorLabel}
                          title={colorLabel}
                          aria-pressed={active}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px]"
                        >
                          <span
                            className={cn(
                              "block h-6 w-6 rounded-full border border-line-strong transition-transform duration-150",
                              active && "scale-110 ring-1 ring-bronze ring-offset-2 ring-offset-surface"
                            )}
                            style={{ backgroundColor: resolveColorHex(color, hex) }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {availableSizes.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 font-mono text-xs uppercase tracking-wider text-fg-secondary">
                    {tDetail("sizeLabel")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {availableSizes.map((variant) => {
                      const out = variant.stock <= 0;
                      const active = selectedSize === variant.size;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          disabled={out}
                          onClick={() => setSelectedSize(variant.size)}
                          aria-pressed={active}
                          className={cn(
                            "min-h-[44px] min-w-[3.25rem] rounded-[2px] border px-3.5 font-mono text-xs font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-95",
                            active
                              ? "border-cta bg-cta text-cta-fg"
                              : "border-line bg-elevated text-fg hover:border-line-strong",
                            out && "cursor-not-allowed opacity-35 line-through"
                          )}
                        >
                          {variant.size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2.5 border-t border-line pt-4">
              <button
                type="button"
                onClick={handleAdd}
                disabled={!selectedVariant || selectedVariant.stock <= 0}
                className="btn-primary w-full gap-2 py-3.5"
              >
                {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                <span>
                  {!selectedVariant || selectedVariant.stock <= 0
                    ? tDetail("soldOut")
                    : added
                      ? tDetail("added")
                      : tDetail("addToCart")}
                </span>
              </button>

              <Link
                href={`/products/${product.slug}`}
                onClick={closeQuickView}
                className="btn-secondary w-full gap-2"
              >
                <span>{locale === "en" ? "View Full Details" : "Xem chi tiết sản phẩm"}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, Flame, ShoppingBag, Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { flashSaleApi, productApi } from "@/lib/api";
import { localizeFlashSaleTitle, localizeProductName } from "@/lib/catalog-i18n";
import { cn, formatPrice } from "@/lib/utils";
import { toNumber } from "@/lib/customer-utils";
import { resolveProductImage } from "@/lib/catalog-media";
import { useCartMutations } from "@/hooks/use-cart-mutations";
import { useUiStore } from "@/stores/ui-store";
import { Reveal, StaggerGroup, RevealItem } from "@/components/motion/reveal";
import { Skeleton } from "@/components/ui/skeleton";

interface FlashItem {
  id: string;
  salePrice: number;
  quantity: number;
  sold: number;
  soldPercent: number;
  remaining: number;
  product: {
    id: string;
    slug: string;
    name: string;
    thumbnail: string;
    basePrice: string | number;
    salePrice?: string | number | null;
  };
}

interface FlashSale {
  id: string;
  name: string;
  startsAt: string;
  endsAt: string;
  items: FlashItem[];
}

interface ProductVariant {
  id: string;
  size: string;
  color: string;
  stock: number;
  reserved?: number | null;
  safetyStock?: number | null;
}

function calcRemaining(endsAt: string) {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) return { h: 0, m: 0, s: 0, expired: true };
  const totalSeconds = Math.floor(diff / 1000);
  return {
    h: Math.floor(totalSeconds / 3600),
    m: Math.floor((totalSeconds % 3600) / 60),
    s: totalSeconds % 60,
    expired: false,
  };
}

function ArenaCountdown({ endsAt, isEn }: { endsAt: string; isEn: boolean }) {
  const [time, setTime] = useState(() => calcRemaining(endsAt));

  useEffect(() => {
    const id = window.setInterval(() => {
      const next = calcRemaining(endsAt);
      setTime(next);
      if (next.expired) window.clearInterval(id);
    }, 1000);
    return () => window.clearInterval(id);
  }, [endsAt]);

  if (time.expired) {
    return (
      <span className="rounded-[2px] border border-error/40 bg-error-light px-3.5 py-1.5 font-mono text-xs font-semibold uppercase text-error">
        {isEn ? "Ended" : "Đã kết thúc"}
      </span>
    );
  }

  const units = [
    { label: isEn ? "HRS" : "GIỜ", val: time.h },
    { label: isEn ? "MIN" : "PHÚT", val: time.m },
    { label: isEn ? "SEC" : "GIÂY", val: time.s },
  ];

  return (
    <div className="flex items-center gap-2" aria-live="off">
      {units.map((u, i) => (
        <div key={u.label} className="flex items-center gap-2">
          <div className="flex min-w-[56px] flex-col items-center rounded-[2px] border border-line-strong bg-canvas px-3 py-2">
            <span className="font-mono text-xl font-semibold tabular-nums leading-none text-fg sm:text-2xl">
              {String(u.val).padStart(2, "0")}
            </span>
            <span className="mt-1 font-mono text-[9px] tracking-[0.2em] text-fg-muted">
              {u.label}
            </span>
          </div>
          {i < units.length - 1 && (
            <span className="font-mono text-lg font-medium text-bronze">:</span>
          )}
        </div>
      ))}
    </div>
  );
}

export default function FlashSalePage() {
  const t = useTranslations("flashSale");
  const locale = useLocale();
  const isEn = locale === "en";
  const openCartDrawer = useUiStore((s) => s.openCartDrawer);
  const { addCartItem } = useCartMutations();

  const [flashSale, setFlashSale] = useState<FlashSale | null>(null);
  const [loading, setLoading] = useState(true);
  const [variantsBySlug, setVariantsBySlug] = useState<Record<string, ProductVariant[]>>({});
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);

  useEffect(() => {
    flashSaleApi
      .getActive()
      .then(async ({ data }) => {
        if (data.data) {
          const detail = await flashSaleApi.getProducts(data.data.id);
          setFlashSale(detail.data.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const availableStock = (v: ProductVariant) =>
    Math.max(0, v.stock - (v.reserved ?? 0) - (v.safetyStock ?? 0));

  const addVariantToCart = (item: FlashItem, variant: ProductVariant) => {
    const stock = availableStock(variant);
    if (stock <= 0) {
      toast.error(isEn ? "Variant out of stock" : "Phiên bản này đã hết hàng");
      return;
    }
    addCartItem.mutate(
      {
        variantId: variant.id,
        productId: item.product.id,
        productName: item.product.name,
        productSlug: item.product.slug,
        thumbnail: resolveProductImage(item.product.thumbnail, item.product.slug),
        size: variant.size,
        color: variant.color,
        price: item.salePrice,
        quantity: 1,
        maxStock: Math.min(stock, Math.max(1, item.remaining)),
      },
      {
        onSuccess: () => {
          setExpandedSlug(null);
          openCartDrawer();
        },
      }
    );
  };

  const handleQuickAdd = async (item: FlashItem) => {
    if (item.remaining <= 0) return;

    const cached = variantsBySlug[item.product.slug];
    if (cached) {
      const inStock = cached.filter((v) => availableStock(v) > 0);
      if (inStock.length === 0) {
        toast.error(t("soldOut"));
        return;
      }
      if (inStock.length === 1) {
        addVariantToCart(item, inStock[0]);
      } else {
        setExpandedSlug((prev) => (prev === item.product.slug ? null : item.product.slug));
      }
      return;
    }

    setAddingId(item.id);
    try {
      const res = await productApi.getBySlug(item.product.slug);
      const variants: ProductVariant[] = res.data?.data?.variants ?? [];
      setVariantsBySlug((prev) => ({ ...prev, [item.product.slug]: variants }));
      const inStock = variants.filter((v) => availableStock(v) > 0);
      if (inStock.length === 0) {
        toast.error(t("soldOut"));
        return;
      }
      if (inStock.length === 1) {
        addVariantToCart(item, inStock[0]);
      } else {
        setExpandedSlug(item.product.slug);
      }
    } catch {
      toast.error(isEn ? "Could not load product sizes" : "Không thể tải tùy chọn size");
    } finally {
      setAddingId(null);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-10 md:py-14">
        <Skeleton className="mb-8 h-40 w-full" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[3/5] w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!flashSale) {
    return (
      <div className="container-page py-16 md:py-24">
        <Reveal className="mx-auto max-w-xl rounded-[2px] border border-line bg-surface px-6 py-14 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-bronze/35 bg-bronze/10 text-bronze">
            <Zap className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="overline-text">
            {isEn ? "PRIVATE ARCHIVE RELEASE" : "PHIÊN BẢN GIỚI HẠN"}
          </p>
          <h1 className="mt-2 font-display text-3xl font-medium text-fg md:text-4xl">
            {t("noActive")}
          </h1>
          <p className="mt-3 text-body-md text-fg-secondary">{t("checkLater")}</p>
          <Link href="/san-pham" className="btn-primary mt-8 gap-2">
            {t("viewProducts")}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    );
  }

  return (
    <div className="container-page py-8 md:py-12">
      {/* Parisian Maison Private Drop Banner */}
      <Reveal>
        <section className="mb-10 rounded-[2px] border border-line-strong bg-surface p-6 md:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-[2px] border border-bronze/40 bg-bronze/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-bronze">
                <span className="h-2 w-2 animate-pulse rounded-full bg-bronze" />
                {isEn ? "LIVE PRIVATE DROP" : "ĐANG DIỄN RA"}
              </div>
              <h1 className="mt-4 font-display text-3xl font-medium text-fg md:text-5xl">
                {localizeFlashSaleTitle(flashSale.name, locale)}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-fg-secondary md:text-base">
                {isEn
                  ? "Limited private-release menswear drops with live Maison inventory."
                  : "Ưu đãi giới hạn theo khung giờ vàng — số lượng được cập nhật trực tiếp."}
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 md:items-end">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-muted">
                {t("endsIn")}
              </span>
              <ArenaCountdown endsAt={flashSale.endsAt} isEn={isEn} />
            </div>
          </div>
        </section>
      </Reveal>

      {/* Product Grid */}
      <StaggerGroup className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {flashSale.items.map((item) => {
          const soldOut = item.remaining <= 0;
          const base = toNumber(item.product.basePrice);
          const discountPct =
            base > item.salePrice ? Math.round(((base - item.salePrice) / base) * 100) : 0;
          const imgSrc = resolveProductImage(item.product.thumbnail, item.product.slug);
          const isExpanded = expandedSlug === item.product.slug;
          const cachedVariants = (variantsBySlug[item.product.slug] ?? []).filter(
            (v) => availableStock(v) > 0
          );

          return (
            <RevealItem key={item.id}>
              <article className="card card-hover group flex h-full flex-col overflow-hidden">
                <Link
                  href={`/san-pham/${item.product.slug}`}
                  className="relative aspect-[3/4] overflow-hidden bg-elevated"
                >
                  <Image
                    src={imgSrc}
                    alt={localizeProductName(item.product.slug, item.product.name, locale)}
                    fill
                    className="object-cover transition-transform duration-500 ease-editorial [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  />
                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-[2px] bg-cta px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-cta-fg">
                      <Zap className="h-3 w-3" aria-hidden="true" />
                      FLASH
                    </span>
                    {discountPct > 0 && (
                      <span className="rounded-[2px] border border-line bg-surface/90 px-2 py-1 font-mono text-[10px] font-semibold tabular-nums text-fg backdrop-blur-md">
                        −{discountPct}%
                      </span>
                    )}
                  </div>

                  {soldOut && (
                    <div className="absolute inset-0 flex items-center justify-center bg-canvas/75 backdrop-blur-sm">
                      <span className="rounded-[2px] border border-line-strong bg-surface px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-fg">
                        {t("soldOut")}
                      </span>
                    </div>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-4">
                  <Link
                    href={`/san-pham/${item.product.slug}`}
                    className="line-clamp-1 font-display text-lg font-medium text-fg transition-colors hover:text-bronze"
                  >
                    {localizeProductName(item.product.slug, item.product.name, locale)}
                  </Link>

                  <div className="mt-1.5 flex items-baseline gap-2.5">
                    <span className="font-mono text-base font-semibold tabular-nums text-fg">
                      {formatPrice(item.salePrice)}
                    </span>
                    {base > item.salePrice && (
                      <span className="font-mono text-xs tabular-nums text-fg-muted line-through">
                        {formatPrice(base)}
                      </span>
                    )}
                  </div>

                  {/* Stock meter */}
                  <div className="mt-3">
                    <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                      <span className="flex items-center gap-1 text-fg-secondary">
                        <Flame className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
                        {t("soldCount", { count: item.sold })}
                      </span>
                      <span className="tabular-nums text-fg-muted">
                        {isEn ? `${item.remaining} left` : `Còn ${item.remaining}`}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-[2px] bg-subtle">
                      <div
                        className="h-full bg-bronze transition-[width] duration-500 ease-editorial"
                        style={{ width: `${Math.min(100, Math.max(6, item.soldPercent))}%` }}
                      />
                    </div>
                  </div>

                  {/* Inline variant picker when multiple sizes exist */}
                  {isExpanded && cachedVariants.length > 0 && (
                    <div className="mt-3 rounded-[2px] border border-line bg-elevated p-2.5 animate-fade-in">
                      <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
                        {isEn ? "Select size to add" : "Chọn size thêm nhanh"}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {cachedVariants.map((v) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => addVariantToCart(item, v)}
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-[2px] border border-line bg-surface px-3 py-1 font-mono text-xs text-fg transition-colors hover:border-cta hover:bg-cta hover:text-cta-fg"
                          >
                            <span>{v.size}</span>
                            {v.color ? (
                              <span className="text-[10px] opacity-75">· {v.color}</span>
                            ) : null}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-auto pt-4">
                    <button
                      type="button"
                      disabled={soldOut || addingId === item.id}
                      onClick={() => void handleQuickAdd(item)}
                      className={cn(
                        "w-full gap-2",
                        soldOut ? "btn-outline opacity-40" : "btn-primary"
                      )}
                    >
                      {isExpanded ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden="true" />
                          {isEn ? "Pick a size above" : "Chọn size ở trên"}
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                          {addingId === item.id
                            ? isEn
                              ? "Loading..."
                              : "Đang tải..."
                            : soldOut
                              ? t("soldOut")
                              : isEn
                                ? "Quick Add"
                                : "Thêm nhanh"}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            </RevealItem>
          );
        })}
      </StaggerGroup>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useLocale } from "next-intl";
import { localizeProductName } from "@/lib/catalog-i18n";
import { resolveProductImage } from "@/lib/catalog-media";
import { formatPrice } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";
import type { ProductCardData } from "@/components/product/product-card";

interface SeleneLookbookReelProps {
  products: ProductCardData[];
}

export function SeleneLookbookReel({ products }: SeleneLookbookReelProps) {
  const locale = useLocale();
  const openQuickView = useUiStore((s) => s.openQuickView);
  const items = products.slice(0, 7);

  const scrollerRef = useRef<HTMLOListElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const syncScrollMeta = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft < maxScroll - 8);
    const ratio = maxScroll > 0 ? el.scrollLeft / maxScroll : 0;
    setActiveIdx(Math.min(items.length - 1, Math.round(ratio * (items.length - 1))));
  }, [items.length]);

  useEffect(() => {
    syncScrollMeta();
    window.addEventListener("resize", syncScrollMeta, { passive: true });
    return () => window.removeEventListener("resize", syncScrollMeta);
  }, [syncScrollMeta]);

  const scrollByCards = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const style = window.getComputedStyle(el);
    const gap = Number.parseFloat(style.columnGap || style.gap || "20") || 20;
    const step = firstCard
      ? Math.round(firstCard.getBoundingClientRect().width + gap)
      : Math.max(280, Math.round(el.clientWidth * 0.25));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  if (items.length === 0) return null;

  const totalLabel = String(items.length).padStart(2, "0");
  const currentLabel = String(activeIdx + 1).padStart(2, "0");
  const progress = items.length > 1 ? (activeIdx + 1) / items.length : 1;

  return (
    <section
      aria-labelledby="selene-reel-heading"
      className="relative border-b border-line bg-canvas py-14 text-fg md:py-20"
    >
      <div className="container-page">
        {/* Crisp Editorial Header + Horizontal Rail Controls */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-bronze">
              {locale === "en"
                ? `Runway Lookbook · ${totalLabel} Looks`
                : `Tuyển Tập Sàn Diễn · ${totalLabel} Thiết Kế`}
            </p>
            <h2
              id="selene-reel-heading"
              className="mt-2 font-display text-3xl font-normal leading-[1.04] text-fg md:text-5xl"
            >
              {locale === "en" ? (
                <>
                  Architectural <em className="italic text-bronze">wardrobe</em> edit
                </>
              ) : (
                <>
                  Tủ đồ <em className="italic text-bronze">kiến trúc</em> hiện đại
                </>
              )}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="hidden items-center gap-3 font-mono text-xs tabular-nums text-fg-secondary sm:flex">
              <span>
                <span className="font-semibold text-fg">{currentLabel}</span> / {totalLabel}
              </span>
              <span className="relative inline-block h-px w-20 bg-line">
                <span
                  className="absolute inset-0 origin-left bg-bronze transition-transform duration-300 ease-editorial"
                  style={{ transform: `scaleX(${progress})` }}
                />
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollByCards(-1)}
                disabled={!canPrev}
                aria-label={locale === "en" ? "Previous looks" : "Xem mẫu trước"}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-surface text-fg transition-colors hover:border-line-strong disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCards(1)}
                disabled={!canNext}
                aria-label={locale === "en" ? "Next looks" : "Xem mẫu tiếp"}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-surface text-fg transition-colors hover:border-line-strong disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <Link href="/products" className="luxury-link ml-1 min-h-[44px]">
              <span>{locale === "en" ? "All Pieces" : "Xem tất cả"}</span>
              <ArrowRight className="ml-2 h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Zero-Gap Snap Horizontal Lookbook Strip (exact 4 full unclipped cards on desktop) */}
        <ol
          ref={scrollerRef}
          onScroll={syncScrollMeta}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:gap-5"
        >
          {items.map((product, i) => {
            const base = Number(product.basePrice ?? product.price ?? 0);
            const sale =
              product.salePrice === null || product.salePrice === undefined
                ? null
                : Number(product.salePrice);
            const price = sale && sale < base ? sale : base;
            const imgSrc = resolveProductImage(
              product.thumbnail ?? product.image,
              product.slug
            );
            const displayName = localizeProductName(product.slug, product.name, locale);

            return (
              <li
                key={product.id}
                className="w-[78vw] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]"
              >
                <figure className="group rounded-[2px] border border-line bg-surface transition-[border-color] duration-200 [@media(hover:hover)_and_(pointer:fine)]:hover:border-line-strong">
                  <div className="relative aspect-[3/4] overflow-hidden bg-elevated">
                    <Link href={`/products/${product.slug}`} className="block h-full w-full">
                      <Image
                        src={imgSrc}
                        alt={displayName}
                        fill
                        sizes="(max-width: 640px) 78vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover transition-transform duration-500 ease-editorial [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                      />
                    </Link>

                    <button
                      type="button"
                      onClick={() => openQuickView(product.slug)}
                      aria-label={`${locale === "en" ? "Quick add" : "Chọn nhanh"} ${displayName}`}
                      className="absolute bottom-3 right-3 z-10 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-surface/90 text-fg backdrop-blur-md transition-colors hover:border-cta hover:bg-cta hover:text-cta-fg"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <figcaption className="flex items-baseline justify-between gap-2.5 border-t border-line px-3.5 py-3 xl:px-4">
                    <Link
                      href={`/products/${product.slug}`}
                      className="min-w-0 truncate font-display text-base font-medium text-fg transition-colors hover:text-bronze xl:text-lg"
                    >
                      {String(i + 1).padStart(2, "0")} · {displayName}
                    </Link>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-fg-secondary">
                      {formatPrice(price)}
                    </span>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

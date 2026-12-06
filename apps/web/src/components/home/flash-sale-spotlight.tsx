"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { flashSaleApi } from "@/lib/api";
import { localizeFlashSaleTitle, localizeProductName } from "@/lib/catalog-i18n";
import { resolveProductImage } from "@/lib/catalog-media";
import { toNumber } from "@/lib/customer-utils";
import { formatPrice } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";
import { FlashSaleCountdown } from "@/components/product/flash-sale-countdown";

interface FlashSaleItem {
  id: string;
  salePrice: number | string;
  quantity: number;
  sold: number;
  soldPercent?: number;
  remaining?: number;
  product: {
    id: string;
    slug: string;
    name: string;
    thumbnail: string;
    basePrice: string | number;
  };
}

interface ActiveFlashSale {
  id: string;
  name: string;
  endsAt: string;
  items: FlashSaleItem[];
}

export function FlashSaleSpotlight() {
  const t = useTranslations("flashSale");
  const locale = useLocale();
  const openQuickView = useUiStore((s) => s.openQuickView);
  const [sale, setSale] = useState<ActiveFlashSale | null>(null);

  useEffect(() => {
    let active = true;
    flashSaleApi
      .getActive()
      .then(async ({ data }) => {
        const summary = data?.data;
        if (!summary || !active) return;
        try {
          const detail = await flashSaleApi.getProducts(summary.id);
          if (active && detail.data?.data) {
            setSale(detail.data.data);
            return;
          }
        } catch {
          // fallback to summary payload
        }
        if (active) setSale(summary);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!sale) return null;

  const items = (sale.items ?? []).slice(0, 3);

  return (
    <section
      aria-labelledby="flash-sale-spotlight-title"
      className="border-b border-line bg-elevated py-14 text-fg md:py-18"
    >
      <div className="container-page">
        <div className="flex flex-col gap-5 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="overline-text inline-flex items-center gap-2">
              <Zap className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
              <span>
                {t("title")} · {locale === "en" ? "Private Edition" : "Phiên Bản Giới Hạn"}
              </span>
            </p>
            <h2
              id="flash-sale-spotlight-title"
              className="mt-2 font-display text-3xl font-normal text-fg md:text-4xl"
            >
              {localizeFlashSaleTitle(sale.name, locale)}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-secondary">
                {t("endsIn")}
              </span>
              <FlashSaleCountdown endsAt={sale.endsAt} />
            </div>

            <Link href="/flash-sale" className="btn-secondary min-h-[44px] gap-2 px-5">
              <span>{t("viewProducts")}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {items.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {items.map((item) => {
              const p = item.product;
              const displayName = localizeProductName(p.slug, p.name, locale);
              const salePrice = toNumber(item.salePrice);
              const basePrice = toNumber(p.basePrice);
              const pct =
                item.soldPercent ??
                (item.quantity > 0
                  ? Math.min(100, Math.round((item.sold / item.quantity) * 100))
                  : 0);
              const remaining = item.remaining ?? Math.max(0, item.quantity - item.sold);
              const soldOut = remaining <= 0;

              return (
                <div
                  key={item.id}
                  className="flex gap-4 rounded-[2px] border border-line bg-surface p-3.5"
                >
                  <Link
                    href={`/products/${p.slug}`}
                    className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-[2px] border border-line bg-elevated"
                  >
                    <Image
                      src={resolveProductImage(p.thumbnail, p.slug)}
                      alt={displayName}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <Link href={`/products/${p.slug}`}>
                        <h3 className="line-clamp-2 font-display text-lg font-medium leading-snug text-fg hover:text-bronze">
                          {displayName}
                        </h3>
                      </Link>
                      <div className="mt-1.5 flex items-baseline gap-2 font-mono tabular-nums">
                        <span className="text-sm font-semibold text-fg">
                          {formatPrice(salePrice)}
                        </span>
                        {basePrice > salePrice && (
                          <span className="text-xs text-fg-muted line-through">
                            {formatPrice(basePrice)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      <div>
                        <div className="mb-1 flex justify-between font-mono text-[10px] tabular-nums text-fg-secondary">
                          <span>{t("soldCount", { count: item.sold })}</span>
                          <span>
                            {soldOut
                              ? t("soldOut")
                              : locale === "en"
                                ? `${remaining} left`
                                : `Còn ${remaining}`}
                          </span>
                        </div>
                        <div className="h-1 w-full overflow-hidden rounded-[2px] bg-line">
                          <div
                            className="h-full bg-bronze"
                            style={{ width: `${Math.min(100, pct)}%` }}
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={soldOut}
                        onClick={() => openQuickView(p.slug)}
                        className="btn-primary min-h-[44px] w-full gap-1.5 px-3 py-1.5 text-[11px]"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {soldOut
                            ? t("soldOut")
                            : locale === "en"
                              ? "Quick Add"
                              : "Mua nhanh"}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

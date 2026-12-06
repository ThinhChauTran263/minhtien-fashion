"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { formatPrice, cn } from "@/lib/utils";
import { localizeColorName, localizeProductName } from "@/lib/catalog-i18n";
import { resolveProductImage } from "@/lib/catalog-media";
import type { LocalCartItem } from "@/stores/cart-store";

interface CartItemCardProps {
  item: LocalCartItem;
  index: number;
  pending: boolean;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
}

const PLACEMENT_LABELS = {
  vi: { chest: "Ngực trái", cuff: "Cổ tay áo", collar: "Gáy cổ" },
  en: { chest: "Left chest", cuff: "Cuff", collar: "Back collar" },
} as const;

export function CartItemCard({
  item,
  index,
  pending,
  onIncrease,
  onDecrease,
  onRemove,
}: CartItemCardProps) {
  const t = useTranslations("cart");
  const locale = useLocale();
  const isEn = locale === "en";
  const lineTotal = item.price * item.quantity;
  const atMaxStock = item.maxStock > 0 && item.quantity >= item.maxStock;
  const imageSrc = resolveProductImage(item.thumbnail, item.productSlug);
  const placementMap = isEn ? PLACEMENT_LABELS.en : PLACEMENT_LABELS.vi;
  const displayName = localizeProductName(item.productSlug, item.productName, locale);
  const displayColor = localizeColorName(item.color, locale);

  return (
    <article
      className={cn(
        "group flex gap-4 rounded-[2px] border border-line bg-surface p-4 transition-[transform,border-color,background-color] duration-200 ease-out-ui sm:gap-5 sm:p-5",
        pending && "scale-[0.99] border-bronze/50 bg-elevated"
      )}
    >
      <Link
        href={`/san-pham/${item.productSlug}`}
        className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-[2px] border border-line bg-elevated sm:w-28"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={imageSrc}
          alt=""
          fill
          className="object-cover transition-transform duration-500 ease-editorial [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 96px, 112px"
          priority={index === 0}
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/san-pham/${item.productSlug}`}
              className="block truncate font-display text-lg font-medium leading-snug text-fg transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:text-bronze sm:text-xl"
            >
              {displayName}
            </Link>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-secondary">
              {displayColor && (
                <span className="rounded-[2px] border border-line bg-elevated px-2 py-0.5">
                  {displayColor}
                </span>
              )}
              <span className="rounded-[2px] border border-line bg-elevated px-2 py-0.5">
                {t("variantSize", { size: item.size })}
              </span>
            </div>

            {item.monogram?.text && (
              <div
                data-testid="cart-item-monogram"
                className="mt-2 inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-[2px] border border-bronze/35 bg-elevated px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-fg-secondary"
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full border border-line-strong"
                  style={{ backgroundColor: item.monogram.colorHex }}
                />
                <span className="truncate">
                  {isEn ? "Atelier Monogram:" : "Thêu tên Atelier:"} &ldquo;{item.monogram.text}&rdquo; ·{" "}
                  {placementMap[item.monogram.placement]} ·{" "}
                  {isEn
                    ? `${localizeColorName(item.monogram.colorName, locale)} Thread`
                    : `Chỉ ${localizeColorName(item.monogram.colorName, locale)}`}
                </span>
                <span className="text-bronze">
                  ({isEn ? "Complimentary" : "Miễn phí"})
                </span>
              </div>
            )}

            <p className="mt-2 font-mono text-xs tabular-nums text-fg-muted">
              {formatPrice(item.price)}
            </p>
          </div>

          <button
            type="button"
            aria-label={t("remove")}
            onClick={onRemove}
            className="-mr-2 -mt-2 flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] text-fg-muted transition-colors active:scale-95 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-error-light [@media(hover:hover)_and_(pointer:fine)]:hover:text-error"
          >
            <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div
            className="inline-flex items-center rounded-[2px] border border-line bg-elevated"
            role="group"
            aria-label={t("quantityLabel")}
          >
            <button
              type="button"
              aria-label={t("decrease")}
              onClick={onDecrease}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] text-fg-secondary transition-colors active:scale-95 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-tint [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span
              className="min-w-[2rem] px-1 text-center font-mono text-sm font-medium tabular-nums text-fg"
              aria-live="polite"
            >
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label={t("increase")}
              onClick={onIncrease}
              disabled={atMaxStock}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] text-fg-secondary transition-colors active:scale-95 disabled:pointer-events-none disabled:opacity-30 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-tint [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <p className="font-mono text-base font-semibold tabular-nums text-fg sm:text-lg">
            {formatPrice(lineTotal)}
          </p>
        </div>

        {atMaxStock && (
          <p className="pt-2 font-mono text-xs text-bronze">{t("maxStock")}</p>
        )}
      </div>
    </article>
  );
}

"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { formatPrice } from "@/lib/utils";
import { localizeColorName, localizeProductName } from "@/lib/catalog-i18n";
import { getCartItemKey, type LocalCartItem } from "@/stores/cart-store";

interface OrderSummaryProps {
  items: LocalCartItem[];
  subtotal: number;
  shippingFee: number;
  discount?: number;
  giftCardDiscount?: number;
  pointsDiscount?: number;
  estimatedDays?: number | null;
  showFreeshipProgress?: boolean;
  mode: "cart" | "checkout";
}

const FREESHIP_THRESHOLD = 500_000;

const PLACEMENT_LABELS = {
  vi: { chest: "Ngực trái", cuff: "Cổ tay áo", collar: "Gáy cổ" },
  en: { chest: "Left chest", cuff: "Cuff", collar: "Back collar" },
} as const;

export function OrderSummary({
  items,
  subtotal,
  shippingFee,
  discount = 0,
  giftCardDiscount = 0,
  pointsDiscount = 0,
  estimatedDays,
  showFreeshipProgress = false,
  mode,
}: OrderSummaryProps) {
  const t = useTranslations("cart");
  const tc = useTranslations("checkout");
  const locale = useLocale();
  const isEn = locale === "en";
  const placementMap = isEn ? PLACEMENT_LABELS.en : PLACEMENT_LABELS.vi;

  const totalDiscount = discount + giftCardDiscount + pointsDiscount;
  const total = Math.max(0, subtotal + shippingFee - totalDiscount);
  const progress = Math.min(1, subtotal / FREESHIP_THRESHOLD);
  const remaining = Math.max(0, FREESHIP_THRESHOLD - subtotal);
  const inCheckout = mode === "checkout";

  return (
    <div className="overflow-hidden rounded-[2px] border border-line bg-surface">
      <div className="border-b border-line bg-elevated px-6 py-4">
        <h2 className="font-display text-xl font-medium text-fg">
          {inCheckout ? tc("summary", { count: items.length }) : t("summary")}
        </h2>
      </div>

      <div className="space-y-5 px-6 py-5">
        {inCheckout && (
          <ul className="max-h-60 space-y-3 overflow-y-auto pr-1 text-sm">
            {items.map((item) => (
              <li key={getCartItemKey(item)} className="flex items-start justify-between gap-3">
                <span className="min-w-0 text-fg-secondary">
                  <span className="block truncate font-medium text-fg">
                    {localizeProductName(item.productSlug, item.productName, locale)}
                  </span>
                  <span className="block font-mono text-xs text-fg-muted">
                    {localizeColorName(item.color, locale)} · {item.size} × {item.quantity}
                  </span>
                  {item.monogram?.text && (
                    <span className="mt-1 inline-flex items-center gap-1.5 rounded-[2px] border border-bronze/35 bg-elevated px-2 py-0.5 font-mono text-[10px] text-fg-secondary">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full border border-line-strong"
                        style={{ backgroundColor: item.monogram.colorHex }}
                      />
                      <span className="truncate">
                        {isEn ? "Monogram:" : "Thêu:"} &ldquo;{item.monogram.text}&rdquo; ·{" "}
                        {placementMap[item.monogram.placement]} ·{" "}
                        {localizeColorName(item.monogram.colorName, locale)}
                      </span>
                    </span>
                  )}
                </span>
                <span className="shrink-0 font-mono text-sm font-medium tabular-nums text-fg">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        )}

        <dl className="space-y-2.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-fg-secondary">{inCheckout ? tc("subtotal") : t("subtotal")}</dt>
            <dd className="font-mono tabular-nums text-fg">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-fg-secondary">
              {inCheckout ? tc("shipping") : t("shipping")}
              {estimatedDays && shippingFee > 0 ? (
                <span className="ml-1.5 font-mono text-[11px] text-fg-muted">
                  ({isEn ? `~${estimatedDays}d` : `~${estimatedDays} ngày`})
                </span>
              ) : null}
            </dt>
            <dd
              className={
                shippingFee === 0
                  ? "font-medium text-bronze"
                  : "font-mono tabular-nums text-fg"
              }
            >
              {shippingFee === 0
                ? inCheckout
                  ? tc("shippingFree")
                  : t("shippingFree")
                : formatPrice(shippingFee)}
            </dd>
          </div>

          {discount > 0 && (
            <div className="flex justify-between text-success">
              <dt>{tc("discount")}</dt>
              <dd className="font-mono tabular-nums">−{formatPrice(discount)}</dd>
            </div>
          )}

          {giftCardDiscount > 0 && (
            <div className="flex justify-between text-bronze">
              <dt>{isEn ? "Gift Card" : "Thẻ quà tặng"}</dt>
              <dd className="font-mono tabular-nums">−{formatPrice(giftCardDiscount)}</dd>
            </div>
          )}

          {pointsDiscount > 0 && (
            <div className="flex justify-between text-fg-secondary">
              <dt>{isEn ? "Loyalty Points" : "Điểm thưởng"}</dt>
              <dd className="font-mono tabular-nums">−{formatPrice(pointsDiscount)}</dd>
            </div>
          )}
        </dl>

        {showFreeshipProgress && (
          <div className="rounded-[2px] border border-line bg-elevated px-4 py-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-fg-secondary">
                {remaining > 0
                  ? t("freeshipHint", { amount: formatPrice(remaining) })
                  : t("shippingFree")}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-bronze">
                {Math.round(progress * 100)}%
              </span>
            </div>
            <div
              className="mt-2 h-1 overflow-hidden rounded-[2px] bg-subtle"
              role="progressbar"
              aria-valuenow={Math.round(progress * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-bronze transition-[width] duration-500 ease-editorial"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-baseline justify-between border-t border-line pt-4">
          <span className="text-xs font-medium uppercase tracking-[0.16em] text-fg-secondary">
            {inCheckout ? tc("total") : t("total")}
          </span>
          <span className="font-mono text-2xl font-semibold tabular-nums text-fg">
            {formatPrice(total)}
          </span>
        </div>

        {!inCheckout && (
          <Link href="/thanh-toan" className="btn-primary w-full gap-2">
            {t("checkout")}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}

        <ul className="space-y-2 border-t border-line pt-4 text-xs text-fg-secondary">
          <li className="flex items-center gap-2">
            <Truck className="h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
            {inCheckout ? tc("trustShipping") : t("trustShipping")}
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
            {inCheckout ? tc("trustReturn") : t("trustReturn")}
          </li>
        </ul>
      </div>
    </div>
  );
}

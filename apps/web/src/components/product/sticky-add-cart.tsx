"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { formatPrice } from "@/lib/utils";

interface StickyAddCartProps {
  visible: boolean;
  productName: string;
  variantSummary?: string;
  price: number;
  onAdd: () => void;
  disabled?: boolean;
  added?: boolean;
}

export function StickyAddCart({
  visible,
  productName,
  variantSummary,
  price,
  onAdd,
  disabled,
  added,
}: StickyAddCartProps) {
  const t = useTranslations("productDetail");

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[84px] z-[42] px-3 md:bottom-5 md:px-6">
      <div className="liquid-glass pointer-events-auto mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-[2px] px-4 py-2.5 animate-slideUp">
        <div className="min-w-0 flex-1 pl-1">
          <p className="truncate font-display text-base font-medium text-fg sm:text-lg">
            {productName}
          </p>
          <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
            <span className="font-semibold text-fg">{formatPrice(price)}</span>
            {variantSummary && <span className="truncate text-fg-muted">· {variantSummary}</span>}
          </div>
        </div>

        <button
          type="button"
          onClick={onAdd}
          disabled={disabled}
          className="btn-primary min-h-[44px] shrink-0 gap-2 px-5 py-2.5 text-[11px]"
        >
          {added ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{t("added")}</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>{t("addToCartShort")}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

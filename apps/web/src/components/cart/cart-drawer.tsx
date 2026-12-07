"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, TicketPercent, Trash2, Truck } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { useUiStore } from "@/stores/ui-store";
import {
  getCartItemKey,
  useCartStore,
  type MonogramConfig,
} from "@/stores/cart-store";
import { useCartMutations } from "@/hooks/use-cart-mutations";
import { cartApi, voucherApi } from "@/lib/api";
import { savePreferredVoucher } from "@/components/layout/campaign-ribbon";
import { localizeColorName, localizeProductName } from "@/lib/catalog-i18n";
import { cn, formatPrice } from "@/lib/utils";
import { toast } from "sonner";

const FREESHIP_THRESHOLD = 500_000;

const PLACEMENT_LABELS: Record<"vi" | "en", Record<MonogramConfig["placement"], string>> = {
  vi: { chest: "Ngực trái", cuff: "Cổ tay áo", collar: "Gáy cổ" },
  en: { chest: "Left chest", cuff: "Cuff", collar: "Back collar" },
};

export function CartDrawer() {
  const t = useTranslations("cart");
  const locale = useLocale();
  const isEn = locale === "en";
  const placementMap = isEn ? PLACEMENT_LABELS.en : PLACEMENT_LABELS.vi;
  const open = useUiStore((s) => s.cartDrawerOpen);
  const setOpen = useUiStore((s) => s.setCartDrawerOpen);
  const close = useUiStore((s) => s.closeCartDrawer);

  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const getTotal = useCartStore((s) => s.getTotal);
  const getCount = useCartStore((s) => s.getCount);
  const { removeCartItem } = useCartMutations();
  const [mounted, setMounted] = useState(false);
  const [availableVouchers, setAvailableVouchers] = useState<
    Array<{ id: string; code: string; minOrder: number; formulaVi: string; formulaEn: string }>
  >([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open || availableVouchers.length > 0) return;
    voucherApi
      .getPublic()
      .then((res) => setAvailableVouchers((res.data?.data || []).slice(0, 3)))
      .catch(() => {});
  }, [open, availableVouchers.length]);

  const count = mounted ? getCount() : 0;
  const subtotal = mounted ? getTotal() : 0;
  const remaining = Math.max(0, FREESHIP_THRESHOLD - subtotal);
  const progress = Math.min(1, subtotal / FREESHIP_THRESHOLD);

  const handleQtyChange = async (
    itemKey: string,
    cartItemId: string | undefined,
    nextQty: number,
    maxStock: number
  ) => {
    if (nextQty <= 0) {
      const target = items.find((i) => getCartItemKey(i) === itemKey);
      if (target) {
        if (cartItemId) {
          removeCartItem.mutate(target);
        } else {
          useCartStore.getState().removeItem(itemKey);
        }
      }
      return;
    }

    const clamped = Math.min(nextQty, Math.max(1, maxStock || 99));
    updateQuantity(itemKey, clamped);

    if (cartItemId) {
      try {
        await cartApi.updateItem(cartItemId, clamped);
      } catch {
        toast.error(t("maxStock"));
      }
    }
  };

  const handleRemove = (itemKey: string) => {
    const item = items.find((i) => getCartItemKey(i) === itemKey);
    if (!item) return;
    if (item.cartItemId) {
      removeCartItem.mutate(item);
    } else {
      useCartStore.getState().removeItem(itemKey);
    }
    toast.success(
      t("removed", {
        name: localizeProductName(item.productSlug, item.productName, locale),
      })
    );
  };

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      side="right"
      title={t("titleWithCount", { count })}
      description={t("overline")}
      className="max-w-md"
    >
      <div className="flex min-h-full flex-col">
        {/* Freeship threshold progress */}
        <div className="border-b border-line bg-elevated/70 px-6 py-3.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 text-fg-secondary">
              <Truck className="h-4 w-4 text-bronze" aria-hidden="true" />
              {remaining > 0 ? (
                <span>{t("freeshipHint", { amount: formatPrice(remaining) })}</span>
              ) : (
                <span className="font-medium text-fg">{t("shippingFree")}</span>
              )}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-fg-muted">
              {Math.round(progress * 100)}%
            </span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden bg-line">
            <div
              className="h-full bg-fg transition-[width] duration-300 ease-out-ui"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
        </div>

        {/* Cart items */}
        <div className="flex-1 divide-y divide-line px-6">
          {!mounted || items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[2px] border border-line bg-elevated text-bronze">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="font-display text-2xl font-medium text-fg">{t("empty")}</p>
              <p className="mt-1.5 max-w-xs text-sm text-fg-secondary">{t("emptyText")}</p>
              <Link href="/products" onClick={close} className="btn-primary mt-6">
                {t("continueShopping")}
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const itemKey = getCartItemKey(item);
              const atMax = item.maxStock > 0 && item.quantity >= item.maxStock;
              const displayName = localizeProductName(item.productSlug, item.productName, locale);
              const displayColor = localizeColorName(item.color, locale);
              return (
                <div key={itemKey} className="flex gap-4 py-4">
                  <Link
                    href={`/products/${item.productSlug}`}
                    onClick={close}
                    className="relative h-24 w-20 shrink-0 overflow-hidden rounded-[2px] border border-line bg-elevated"
                  >
                    {item.thumbnail ? (
                      <Image
                        src={item.thumbnail}
                        alt={displayName}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    ) : null}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.productSlug}`}
                          onClick={close}
                          className="line-clamp-2 text-sm font-medium text-fg transition-colors hover:text-bronze"
                        >
                          {displayName}
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleRemove(itemKey)}
                          aria-label={t("remove")}
                          className="-mr-2 -mt-2 flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] text-fg-muted transition-colors hover:bg-tint hover:text-error"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-fg-muted">
                        <span className="rounded-[2px] border border-line bg-elevated px-1.5 py-0.5 text-fg-secondary">
                          {t("variantSize", { size: item.size })}
                        </span>
                        {displayColor && (
                          <span className="rounded-[2px] border border-line bg-elevated px-1.5 py-0.5 text-fg-secondary">
                            {displayColor}
                          </span>
                        )}
                      </div>

                      {item.monogram?.text && (
                        <div className="mt-2 inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-[2px] border border-bronze/35 bg-elevated px-2 py-1 font-mono text-[10px] tracking-[0.06em] text-fg-secondary">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 shrink-0 rounded-full border border-line-strong"
                            style={{ backgroundColor: item.monogram.colorHex }}
                          />
                          <span className="truncate">
                            {isEn ? "Atelier Monogram:" : "Thêu tên Atelier:"} &ldquo;
                            {item.monogram.text}&rdquo; ·{" "}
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
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-[2px] border border-line bg-surface">
                        <button
                          type="button"
                          onClick={() =>
                            handleQtyChange(
                              itemKey,
                              item.cartItemId,
                              item.quantity - 1,
                              item.maxStock
                            )
                          }
                          aria-label={t("decrease")}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center text-fg-secondary transition-colors active:scale-95 hover:text-fg"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[1.5rem] text-center font-mono text-xs font-medium tabular-nums text-fg">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={atMax}
                          onClick={() =>
                            handleQtyChange(
                              itemKey,
                              item.cartItemId,
                              item.quantity + 1,
                              item.maxStock
                            )
                          }
                          aria-label={t("increase")}
                          className={cn(
                            "flex min-h-[44px] min-w-[44px] items-center justify-center text-fg-secondary transition-colors active:scale-95 hover:text-fg",
                            atMax && "cursor-not-allowed opacity-35"
                          )}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="font-mono text-sm font-medium tabular-nums text-fg">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sticky footer summary */}
        {mounted && items.length > 0 && (
          <div className="border-t border-line bg-elevated/90 px-6 py-5 backdrop-blur-xl">
            {availableVouchers.length > 0 && (
              <div className="mb-3.5 rounded-[2px] border border-bronze/30 bg-surface px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-bronze">
                    <TicketPercent className="h-3.5 w-3.5" aria-hidden="true" />
                    {isEn ? "Available Privilege" : "Ưu đãi khả dụng"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const best =
                        availableVouchers.find((v) => subtotal >= v.minOrder) ||
                        availableVouchers[0];
                      savePreferredVoucher(best.code);
                      toast.success(
                        isEn
                          ? `Saved ${best.code} for checkout`
                          : `Đã lưu mã ${best.code} cho bước thanh toán`
                      );
                    }}
                    className="font-mono text-[10px] font-semibold uppercase tracking-wider text-fg underline decoration-bronze underline-offset-4 hover:text-bronze"
                  >
                    {(availableVouchers.find((v) => subtotal >= v.minOrder) || availableVouchers[0])
                      .code}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-fg-secondary">
                  {(() => {
                    const best =
                      availableVouchers.find((v) => subtotal >= v.minOrder) ||
                      availableVouchers[0];
                    return isEn ? best.formulaEn : best.formulaVi;
                  })()}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between text-sm">
              <span className="text-fg-secondary">{t("subtotal")}</span>
              <span className="font-mono text-lg font-medium tabular-nums text-fg">
                {formatPrice(subtotal)}
              </span>
            </div>

            <div className="mt-2 flex items-center gap-1.5 text-xs text-fg-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
              <span>{t("trustReturn")}</span>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/checkout"
                onClick={close}
                className="btn-primary w-full justify-between px-6"
              >
                <span>{t("checkout")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/cart" onClick={close} className="btn-secondary w-full">
                {t("title")}
              </Link>
            </div>
          </div>
        )}
      </div>
    </Sheet>
  );
}

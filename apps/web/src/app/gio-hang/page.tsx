"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { getCartItemKey, useCartStore } from "@/stores/cart-store";
import { cartApi } from "@/lib/api";
import { RecentlyViewed } from "@/components/product/recently-viewed";
import { CrossSellProducts } from "@/components/product/cross-sell-products";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal, StaggerGroup, RevealItem } from "@/components/motion/reveal";
import { useCartMutations } from "@/hooks/use-cart-mutations";
import { CartItemCard } from "@/components/cart/cart-item-card";
import { OrderSummary } from "@/components/cart/order-summary";
import { CheckoutSteps } from "@/components/cart/checkout-steps";
import { toast } from "sonner";

function CartPageSkeleton() {
  return (
    <div className="container-page py-8 md:py-12" role="status" aria-label="Loading cart">
      <Skeleton className="mb-4 h-5 w-64" />
      <Skeleton className="mb-8 h-10 w-72" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex gap-4 rounded-[2px] border border-line bg-surface p-4"
            >
              <Skeleton className="aspect-[3/4] w-24 shrink-0 sm:w-28" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-28" />
              </div>
            </div>
          ))}
        </div>
        <div className="h-fit rounded-[2px] border border-line bg-surface p-6">
          <Skeleton className="mb-5 h-6 w-32" />
          <Skeleton className="mb-3 h-4 w-full" />
          <Skeleton className="mb-6 h-4 w-5/6" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
      <span className="sr-only">Loading cart</span>
    </div>
  );
}

export default function CartPage() {
  const t = useTranslations("cart");
  const tHome = useTranslations("home");
  const { items, updateQuantity, getTotal } = useCartStore();
  const { removeCartItem } = useCartMutations();
  const [mounted, setMounted] = useState(false);
  const [pendingItemKey, setPendingItemKey] = useState<string | null>(null);
  const [liveMessage, setLiveMessage] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const total = getTotal();
  const shippingFee = total >= 500_000 ? 0 : 30_000;

  const markOptimisticChange = (itemKey: string, message: string) => {
    setPendingItemKey(itemKey);
    setLiveMessage(message);
    window.setTimeout(() => setPendingItemKey(null), 280);
  };

  const handleQtyChange = async (
    itemKey: string,
    cartItemId: string | undefined,
    nextQty: number,
    productName: string,
    maxStock: number
  ) => {
    if (nextQty <= 0) {
      const target = items.find((i) => getCartItemKey(i) === itemKey);
      if (target) {
        markOptimisticChange(itemKey, t("removed", { name: productName }));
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
    markOptimisticChange(itemKey, t("qtyUpdated", { name: productName }));

    if (cartItemId) {
      try {
        await cartApi.updateItem(cartItemId, clamped);
      } catch {
        toast.error(t("maxStock"));
      }
    }
  };

  if (!mounted) return <CartPageSkeleton />;

  if (items.length === 0) {
    return (
      <div className="container-page py-14 md:py-24">
        <Reveal className="mx-auto max-w-xl rounded-[2px] border border-line bg-surface px-6 py-14 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-bronze/35 bg-bronze/10 text-bronze">
            <ShoppingBag className="h-7 w-7" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <p className="overline-text">{t("overline")}</p>
          <h1 className="mt-2 font-display text-3xl font-medium text-fg md:text-4xl">
            {t("empty")}
          </h1>
          <p className="mt-3 text-body-md text-fg-secondary">{t("emptyText")}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/san-pham" className="btn-primary w-full gap-2 sm:w-auto">
              {t("continueShopping")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/ao-co-co" className="btn-outline w-full sm:w-auto">
              {t("shopCollared")}
            </Link>
          </div>
        </Reveal>
        <RecentlyViewed title={tHome("recentlyViewed")} />
      </div>
    );
  }

  return (
    <div className="container-page py-8 md:py-12">
      <CheckoutSteps current={1} />

      <Reveal className="mb-8 mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="overline-text">{t("overline")}</p>
          <h1 className="mt-2 font-display text-3xl font-medium text-fg md:text-4xl">
            {t("titleWithCount", { count: items.length })}
          </h1>
        </div>
        <Link href="/san-pham" className="luxury-link min-h-[44px] gap-2">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("continueShopping")}
        </Link>
      </Reveal>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        <StaggerGroup className="space-y-4 lg:col-span-2">
          {items.map((item, index) => {
            const itemKey = getCartItemKey(item);
            return (
              <RevealItem key={itemKey}>
                <CartItemCard
                  item={item}
                  index={index}
                  pending={pendingItemKey === itemKey}
                  onDecrease={() =>
                    void handleQtyChange(
                      itemKey,
                      item.cartItemId,
                      item.quantity - 1,
                      item.productName,
                      item.maxStock
                    )
                  }
                  onIncrease={() =>
                    void handleQtyChange(
                      itemKey,
                      item.cartItemId,
                      item.quantity + 1,
                      item.productName,
                      item.maxStock
                    )
                  }
                  onRemove={() => {
                    markOptimisticChange(
                      itemKey,
                      t("removed", { name: item.productName })
                    );
                    window.setTimeout(() => {
                      if (item.cartItemId) {
                        removeCartItem.mutate(item);
                      } else {
                        useCartStore.getState().removeItem(itemKey);
                      }
                    }, 100);
                  }}
                />
              </RevealItem>
            );
          })}
        </StaggerGroup>

        <Reveal direction="left" delay={0.08} className="lg:sticky lg:top-24">
          <OrderSummary
            items={items}
            subtotal={total}
            shippingFee={shippingFee}
            showFreeshipProgress
            mode="cart"
          />
        </Reveal>
      </div>

      <CrossSellProducts productIds={items.map((item) => item.productId)} />
      <RecentlyViewed title={tHome("recentlyViewed")} />
      <p className="sr-only" aria-live="polite">
        {liveMessage}
      </p>
    </div>
  );
}

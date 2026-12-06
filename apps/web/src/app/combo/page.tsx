"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Layers, Package, ShoppingBag, Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { bundleApi, cartApi } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import { LOOKBOOK_MEDIA, resolveProductImage } from "@/lib/catalog-media";
import { useCartStore } from "@/stores/cart-store";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal, StaggerGroup, RevealItem } from "@/components/motion/reveal";

interface BundleVariant {
  id: string;
  size: string;
  color: string;
  stock: number;
  reserved?: number | null;
  safetyStock?: number | null;
}

interface BundleItem {
  id: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    slug: string;
    name: string;
    thumbnail: string;
    basePrice: string | number;
    salePrice?: string | number | null;
    variants?: BundleVariant[];
  };
}

interface Bundle {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  thumbnail?: string | null;
  items: BundleItem[];
  pricing: {
    originalPrice: number;
    discount: number;
    finalPrice: number;
    savedPercent: number;
  };
}

function getAvailableStock(v: BundleVariant) {
  return Math.max(0, v.stock - (v.reserved ?? 0) - (v.safetyStock ?? 0));
}

export default function ComboPage() {
  const t = useTranslations("combo");
  const isEn = useLocale() === "en";
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openCartDrawer = useUiStore((s) => s.openCartDrawer);

  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingSlug, setAddingSlug] = useState<string | null>(null);

  const [activeBundle, setActiveBundle] = useState<Bundle | null>(null);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  useEffect(() => {
    bundleApi
      .getAll()
      .then(({ data }) => setBundles(data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const addAllToBag = async (bundleDetail: Bundle, customSelection?: Record<string, string>) => {
    const itemsToAdd: { variant: BundleVariant; item: BundleItem }[] = [];

    for (const bi of bundleDetail.items) {
      const variants = bi.product.variants ?? [];
      const chosenId = customSelection?.[bi.productId];
      const chosen =
        variants.find((v) => v.id === chosenId && getAvailableStock(v) > 0) ??
        variants.find((v) => getAvailableStock(v) > 0);

      if (!chosen) {
        toast.error(
          isEn
            ? `${bi.product.name} is currently out of stock`
            : `${bi.product.name} hiện đang hết hàng`
        );
        return;
      }
      itemsToAdd.push({ variant: chosen, item: bi });
    }

    const cartStore = useCartStore.getState();

    for (const { variant, item } of itemsToAdd) {
      const price = Number(item.product.salePrice ?? item.product.basePrice);
      const maxStock = getAvailableStock(variant);
      cartStore.addItem({
        variantId: variant.id,
        productId: item.product.id,
        productName: item.product.name,
        productSlug: item.product.slug,
        thumbnail: resolveProductImage(item.product.thumbnail, item.product.slug),
        size: variant.size,
        color: variant.color,
        price,
        quantity: item.quantity,
        maxStock,
      });

      if (isAuthenticated) {
        try {
          await cartApi.addItem(variant.id, item.quantity);
        } catch {
          // Local store already updated; ignore transient server sync failures
        }
      }
    }

    toast.success(
      isEn
        ? `Added "${bundleDetail.name}" set to bag`
        : `Đã thêm cả set "${bundleDetail.name}" vào túi`
    );
    setActiveBundle(null);
    openCartDrawer();
  };

  const handleQuickAddBundle = async (bundle: Bundle) => {
    setAddingSlug(bundle.slug);
    try {
      const { data } = await bundleApi.getBySlug(bundle.slug);
      const detail: Bundle = data.data;
      await addAllToBag(detail);
    } catch {
      toast.error(
        isEn ? "Could not load bundle details" : "Không thể tải chi tiết bộ phối"
      );
    } finally {
      setAddingSlug(null);
    }
  };

  const openOutfitBuilder = async (bundle: Bundle) => {
    setAddingSlug(bundle.slug);
    try {
      const { data } = await bundleApi.getBySlug(bundle.slug);
      const detail: Bundle = data.data;
      const defaults: Record<string, string> = {};
      for (const bi of detail.items) {
        const firstInStock = (bi.product.variants ?? []).find(
          (v) => getAvailableStock(v) > 0
        );
        if (firstInStock) defaults[bi.productId] = firstInStock.id;
      }
      setSelectedVariants(defaults);
      setActiveBundle(detail);
    } catch {
      toast.error(
        isEn ? "Could not load outfit builder" : "Không thể mở trình phối set"
      );
    } finally {
      setAddingSlug(null);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-10 md:py-14">
        <Skeleton className="mb-10 h-28 w-full" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[460px] w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10 md:py-14">
      <PageHeader
        overline={isEn ? "CURATED SILHOUETTES" : "COMBO PHỐI ĐỒ MAISON"}
        title={t("title")}
        description={t("subtitle")}
      />

      {bundles.length === 0 ? (
        <Reveal className="mt-10 rounded-[2px] border border-line bg-surface px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-bronze/30 bg-bronze/10 text-bronze">
            <Package className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="font-display text-2xl font-medium text-fg">{t("empty")}</p>
          <Link href="/san-pham" className="btn-primary mt-6">
            {isEn ? "Explore Collection" : "Khám phá sản phẩm"}
          </Link>
        </Reveal>
      ) : (
        <StaggerGroup className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bundles.map((b, idx) => {
            const coverSrc = b.thumbnail
              ? resolveProductImage(b.thumbnail, b.slug)
              : LOOKBOOK_MEDIA[idx % LOOKBOOK_MEDIA.length].image;
            const isBusy = addingSlug === b.slug;

            return (
              <RevealItem key={b.id}>
                <article className="card card-hover group flex h-full flex-col overflow-hidden">
                  <div className="relative aspect-[4/3] overflow-hidden bg-elevated">
                    <Image
                      src={coverSrc}
                      alt={b.name}
                      fill
                      className="object-cover transition-transform duration-500 ease-editorial [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    />
                    <div className="absolute left-3 top-3 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-[2px] border border-line bg-surface/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-fg backdrop-blur-md">
                        <Layers className="h-3 w-3 text-bronze" aria-hidden="true" />
                        {t("items", { count: b.items?.length ?? 0 })}
                      </span>
                    </div>

                    {b.pricing?.savedPercent > 0 && (
                      <span className="absolute right-3 top-3 rounded-[2px] bg-cta px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-cta-fg">
                        −{b.pricing.savedPercent}%
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-display text-2xl font-medium text-fg">
                      {b.name}
                    </h2>
                    {b.description && (
                      <p className="mt-1.5 line-clamp-2 text-sm text-fg-secondary">
                        {b.description}
                      </p>
                    )}

                    <ul className="mt-4 space-y-2 border-t border-line pt-4">
                      {b.items.map((bi) => (
                        <li key={bi.id} className="flex items-center gap-2.5 text-xs">
                          <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-[2px] border border-line bg-elevated">
                            <Image
                              src={resolveProductImage(bi.product.thumbnail, bi.product.slug)}
                              alt={bi.product.name}
                              fill
                              className="object-cover"
                              sizes="36px"
                            />
                          </div>
                          <Link
                            href={`/san-pham/${bi.product.slug}`}
                            className="min-w-0 flex-1 truncate text-fg-secondary transition-colors hover:text-bronze"
                          >
                            {bi.product.name}
                          </Link>
                          <span className="font-mono text-fg-muted">×{bi.quantity}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 flex items-end justify-between border-t border-line pt-4">
                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-fg-muted">
                          {isEn ? "Bundle Price" : "Giá trọn bộ"}
                        </span>
                        <div className="mt-0.5 flex items-baseline gap-2">
                          <span className="font-mono text-xl font-semibold tabular-nums text-fg">
                            {formatPrice(b.pricing?.finalPrice ?? 0)}
                          </span>
                          <span className="font-mono text-xs tabular-nums text-fg-muted line-through">
                            {formatPrice(b.pricing?.originalPrice ?? 0)}
                          </span>
                        </div>
                      </div>
                      {b.pricing?.discount > 0 && (
                        <span className="rounded-[2px] border border-success/30 bg-success-light px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] tabular-nums text-success">
                          {isEn ? "Save " : "Tiết kiệm "}
                          {formatPrice(b.pricing.discount)}
                        </span>
                      )}
                    </div>

                    <div className="mt-5 flex flex-col gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleQuickAddBundle(b)}
                        className="btn-primary w-full gap-2"
                      >
                        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        {isBusy
                          ? isEn
                            ? "Adding..."
                            : "Đang thêm..."
                          : isEn
                            ? "Add full set to bag"
                            : "Thêm cả set vào túi"}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void openOutfitBuilder(b)}
                        className="btn-outline w-full gap-2"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
                        {isEn ? "Customize sizes per piece" : "Chọn size từng món"}
                      </button>
                    </div>
                  </div>
                </article>
              </RevealItem>
            );
          })}
        </StaggerGroup>
      )}

      {/* Interactive Outfit Builder Modal */}
      <Modal
        open={Boolean(activeBundle)}
        onOpenChange={(open) => {
          if (!open) setActiveBundle(null);
        }}
        title={activeBundle?.name || ""}
        size="lg"
      >
        {activeBundle && (
          <div className="space-y-4">
            <p className="text-sm text-fg-secondary">
              {isEn
                ? "Select your preferred size & color for each garment in this curated look."
                : "Tùy chỉnh size và màu sắc cho từng sản phẩm trong bộ phối."}
            </p>
            {activeBundle.items.map((bi) => {
              const variants = bi.product.variants ?? [];
              const selectedId = selectedVariants[bi.productId];
              return (
                <div
                  key={bi.id}
                  className="rounded-[2px] border border-line bg-elevated p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-[2px] border border-line bg-surface">
                      <Image
                        src={resolveProductImage(bi.product.thumbnail, bi.product.slug)}
                        alt={bi.product.name}
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-base font-medium text-fg">
                        {bi.product.name}
                      </p>
                      <p className="font-mono text-xs text-fg-muted">
                        {isEn ? `Qty: ${bi.quantity}` : `Số lượng: ${bi.quantity}`}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {variants.map((v) => {
                      const stock = getAvailableStock(v);
                      const disabled = stock <= 0;
                      const isSel = selectedId === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          disabled={disabled}
                          onClick={() =>
                            setSelectedVariants((prev) => ({
                              ...prev,
                              [bi.productId]: v.id,
                            }))
                          }
                          className={cn(
                            "inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border px-3 py-1.5 font-mono text-xs transition-colors",
                            isSel
                              ? "border-cta bg-cta font-semibold text-cta-fg"
                              : disabled
                                ? "cursor-not-allowed border-line bg-canvas text-fg-muted opacity-40"
                                : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
                          )}
                        >
                          {isSel && <Check className="h-3 w-3" aria-hidden="true" />}
                          <span>
                            {v.size} · {v.color}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <div className="flex items-center justify-between border-t border-line pt-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-fg-muted">
                  {isEn ? "Bundle Total" : "Tổng set ưu đãi"}
                </p>
                <p className="font-mono text-xl font-semibold tabular-nums text-fg">
                  {formatPrice(activeBundle.pricing.finalPrice)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void addAllToBag(activeBundle, selectedVariants)}
                className="btn-primary gap-2"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                {isEn ? "Add full set to bag" : "Thêm cả set vào túi"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

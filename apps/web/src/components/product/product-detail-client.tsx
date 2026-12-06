"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Check,
  Heart,
  Minus,
  Plus,
  Ruler,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  Undo2,
  Zap,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toNumber } from "@/lib/customer-utils";
import {
  localizeCategoryName,
  localizeColorName,
  localizeProductDescription,
  localizeProductMaterial,
  localizeProductName,
} from "@/lib/catalog-i18n";
import { resolveProductImage } from "@/lib/catalog-media";
import { trackAddToCart, trackViewItem } from "@/lib/analytics";
import { userApi } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import { useCartMutations } from "@/hooks/use-cart-mutations";
import { useAuthStore } from "@/stores/auth-store";
import { useCartStore, type LocalCartItem } from "@/stores/cart-store";
import { useCompareStore } from "@/stores/compare-store";
import { useUiStore } from "@/stores/ui-store";
import {
  AtelierMonogramStudio,
  getMonogramPlacementLabel,
  type MonogramConfig,
} from "./atelier-monogram-studio";
import { Garment3DStage } from "./garment-3d-stage";
import { SmartFitRecommender } from "./smart-fit-recommender";
import { SizeGuideModal } from "./size-guide-modal";
import { StarRating } from "./star-rating";
import { StickyAddCart } from "./sticky-add-cart";
import { resolveColorHex } from "./product-card";

interface ProductVariant {
  id: string;
  sku?: string;
  size: string;
  color: string;
  colorHex: string;
  stock: number;
  price?: string | number | null;
  images?: string[];
}

interface ProductDetail {
  id: string;
  slug: string;
  name: string;
  categoryId?: string | null;
  category?: { name: string } | string | null;
  description: string;
  material?: string | null;
  basePrice: string | number;
  salePrice?: string | number | null;
  rating?: number | string | null;
  reviewCount?: number | null;
  thumbnail: string;
  images: string[];
  variants: ProductVariant[];
}

function AccordionItem({
  id,
  title,
  open,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="border-b border-line last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={id}
        className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-4 py-4 text-left"
      >
        <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-fg">
          {title}
        </span>
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border transition-[transform,background-color,border-color,color] duration-200 ease-out-ui",
            open
              ? "rotate-45 border-cta bg-cta text-cta-fg"
              : "border-line text-fg-secondary hover:border-line-strong hover:text-fg"
          )}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </span>
      </button>
      {open && (
        <div
          id={id}
          className="animate-fadeIn space-y-3 pb-5 text-sm leading-relaxed text-fg-secondary"
        >
          {children}
        </div>
      )}
    </div>
  );
}

const LOW_STOCK_THRESHOLD = 5;

export function ProductDetailClient({ product }: { product: ProductDetail }) {
  const t = useTranslations("productDetail");
  const tProduct = useTranslations("product");
  const tReview = useTranslations("review");
  const locale = useLocale();
  const router = useRouter();

  const { addCartItem } = useCartMutations();
  const { isHydrated, hydrate } = useAuthStore();
  const openCartDrawer = useUiStore((s) => s.openCartDrawer);
  const addCompare = useCompareStore((s) => s.add);
  const removeCompare = useCompareStore((s) => s.remove);
  const inCompare = useCompareStore((s) => s.has(product.id));

  const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const [selectedColor, setSelectedColor] = useState<string | null>(firstAvailable?.color ?? null);
  const [selectedSize, setSelectedSize] = useState<string | null>(firstAvailable?.size ?? null);
  const [added, setAdded] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isBuying, setIsBuying] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [colorTransitioning, setColorTransitioning] = useState(false);
  const [openAccordion, setOpenAccordion] = useState(0);
  const [liveMessage, setLiveMessage] = useState("");
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [fitOpen, setFitOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [monogramEnabled, setMonogramEnabled] = useState(false);
  const [monogramConfig, setMonogramConfig] = useState<MonogramConfig>({
    text: "",
    font: "serif",
    colorName: "Đồng Cổ",
    colorHex: "#8C7853",
    placement: "chest",
  });

  const activeMonogram = useMemo<MonogramConfig | undefined>(() => {
    const trimmed = monogramConfig.text.trim();
    if (!monogramEnabled || !trimmed) return undefined;
    return { ...monogramConfig, text: trimmed };
  }, [monogramEnabled, monogramConfig]);

  const addToCartRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    trackViewItem({ ...product, category: product.category ?? undefined });
  }, [product]);

  useEffect(() => {
    const el = addToCartRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyBar(!entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const colors = useMemo(() => Array.from(new Set(product.variants.map((v) => v.color))), [product]);
  const allSizes = useMemo(() => Array.from(new Set(product.variants.map((v) => v.size))), [product]);

  const availableSizes = useMemo(() => {
    if (!selectedColor) return product.variants;
    return product.variants.filter((v) => v.color === selectedColor);
  }, [product, selectedColor]);

  const selectedVariant = product.variants.find(
    (v) => v.color === selectedColor && v.size === selectedSize
  );
  const price = toNumber(selectedVariant?.price ?? product.salePrice ?? product.basePrice);

  const basePriceNum = toNumber(product.basePrice);
  const hasSale =
    product.salePrice != null && basePriceNum > 0 && toNumber(product.salePrice) < basePriceNum;
  const discountPct = hasSale
    ? Math.round(((basePriceNum - toNumber(product.salePrice)) / basePriceNum) * 100)
    : 0;
  const soldOutAll = product.variants.length > 0 && product.variants.every((v) => v.stock <= 0);

  const rating = Number(product.rating ?? 0);
  const reviewCount = Number(product.reviewCount ?? 0);
  const totalStock = product.variants.reduce((sum, v) => sum + Number(v.stock ?? 0), 0);

  const maxQty = Math.max(1, selectedVariant?.stock ?? 1);
  const safeQty = Math.min(quantity, maxQty);

  const galleryImages = useMemo(() => {
    const variantImgs =
      selectedVariant?.images && selectedVariant.images.length > 0
        ? selectedVariant.images
        : product.variants.find((v) => v.color === selectedColor && v.images?.length)?.images;
    const raw = variantImgs?.length
      ? variantImgs
      : product.images.length
        ? product.images
        : [product.thumbnail];
    return raw.map((img) => resolveProductImage(img, product.slug));
  }, [product, selectedColor, selectedVariant]);

  const primaryThumb = galleryImages[0] ?? resolveProductImage(product.thumbnail, product.slug);
  const displayName = localizeProductName(product.slug, product.name, locale);
  const displayDescription = localizeProductDescription(
    product.slug,
    product.description,
    locale
  );
  const displayMaterial = localizeProductMaterial(product.slug, product.material, locale);

  const buildCartItem = (): LocalCartItem | null => {
    if (!selectedVariant) return null;
    return {
      variantId: selectedVariant.id,
      productId: product.id,
      productName: displayName,
      productSlug: product.slug,
      thumbnail: primaryThumb,
      size: selectedVariant.size,
      color: selectedVariant.color,
      price,
      quantity: safeQty,
      maxStock: selectedVariant.stock,
      ...(activeMonogram ? { monogram: activeMonogram } : {}),
    };
  };

  const handleColorChange = (color: string) => {
    if (color === selectedColor) return;
    setColorTransitioning(true);
    setSelectedColor(color);
    setActiveImage(0);
    const firstSize =
      product.variants.find((v) => v.color === color && v.stock > 0) ??
      product.variants.find((v) => v.color === color);
    setSelectedSize(firstSize?.size ?? null);
    window.setTimeout(() => setColorTransitioning(false), 200);
  };

  const handleAddToCart = async () => {
    if (!selectedVariant || selectedVariant.stock === 0 || isAdding) return;
    const item = buildCartItem();
    if (!item) return;

    if (!isHydrated) {
      await hydrate();
    }

    setIsAdding(true);
    setLiveMessage(`${product.name} is being added to cart`);

    if (useAuthStore.getState().isAuthenticated) {
      addCartItem.mutate(item);
    } else {
      useCartStore.getState().addItem(item);
    }

    trackAddToCart(item);
    setAdded(true);
    setLiveMessage(`${product.name} added to cart`);
    const monogramDesc = activeMonogram
      ? ` · ${locale === "en" ? "Monogram" : "Thêu"} "${activeMonogram.text}" (${getMonogramPlacementLabel(activeMonogram.placement, locale)})`
      : "";
    toast.success(t("added"), {
      description: `${selectedVariant.color} / ${selectedVariant.size}${monogramDesc}`,
    });
    openCartDrawer();
    window.setTimeout(() => setIsAdding(false), 350);
    window.setTimeout(() => setAdded(false), 1800);
  };

  const handleBuyNow = async () => {
    if (!selectedVariant || selectedVariant.stock === 0 || isBuying) return;
    const item = buildCartItem();
    if (!item) return;

    if (!isHydrated) {
      await hydrate();
    }
    if (!useAuthStore.getState().isAuthenticated) {
      useCartStore.getState().addItem(item);
      trackAddToCart(item);
      toast.info(
        locale === "en"
          ? "Sign in to complete checkout."
          : "Vui lòng đăng nhập để hoàn tất thanh toán."
      );
      router.push(`/login?next=${encodeURIComponent("/checkout")}`);
      return;
    }

    setIsBuying(true);
    try {
      await addCartItem.mutateAsync(item);
      trackAddToCart(item);
      router.push("/checkout");
    } catch {
      // Handled in useCartMutations.onError
    } finally {
      setIsBuying(false);
    }
  };

  const handleWishlist = async () => {
    if (wishlistBusy) return;
    if (!isHydrated) await hydrate();
    if (!useAuthStore.getState().isAuthenticated) {
      toast.info(
        locale === "en"
          ? "Sign in to save to wishlist."
          : "Vui lòng đăng nhập để lưu sản phẩm yêu thích."
      );
      router.push(`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`);
      return;
    }
    const next = !wishlisted;
    setWishlisted(next);
    setWishlistBusy(true);
    try {
      if (next) {
        await userApi.addToWishlist(product.id);
        toast.success(locale === "en" ? "Added to wishlist" : "Đã thêm vào yêu thích");
      } else {
        await userApi.removeFromWishlist(product.id);
        toast.success(locale === "en" ? "Removed from wishlist" : "Đã bỏ khỏi yêu thích");
      }
    } catch {
      setWishlisted(!next);
      toast.error(locale === "en" ? "Unable to update wishlist" : "Không thể cập nhật yêu thích");
    } finally {
      setWishlistBusy(false);
    }
  };

  const handleCompare = () => {
    if (inCompare) {
      removeCompare(product.id);
      return;
    }
    const rawCategory =
      typeof product.category === "string"
        ? product.category
        : product.category?.name ?? tProduct("categoryFallback");
    const categoryName = localizeCategoryName(rawCategory, locale);
    const ok = addCompare({
      id: product.id,
      slug: product.slug,
      name: displayName,
      price,
      image: primaryThumb,
      category: categoryName,
      material: displayMaterial || product.material,
      sizes: allSizes,
      colors,
      stock: totalStock,
    });
    if (!ok) toast.error(tProduct("compareLimit"));
    else toast.success(locale === "en" ? "Added to compare" : "Đã thêm vào so sánh");
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
        {/* 3D Interactive Garment Studio */}
        <div>
          <Garment3DStage
            productName={displayName}
            slug={product.slug}
            images={galleryImages}
            material={displayMaterial || product.material}
            activeIndex={activeImage}
            onActiveIndexChange={setActiveImage}
            colorTransitioning={colorTransitioning}
            monogram={activeMonogram}
            badgeOverlay={
              <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-col items-start gap-2">
                {soldOutAll ? (
                  <span className="rounded-[2px] border border-line bg-surface/90 px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-fg-secondary backdrop-blur-md">
                    {t("soldOut")}
                  </span>
                ) : (
                  hasSale && (
                    <span className="rounded-[2px] bg-cta px-3 py-1 font-mono text-xs font-bold tabular-nums text-cta-fg">
                      -{discountPct}%
                    </span>
                  )
                )}
              </div>
            }
          />
        </div>

        {/* Sticky Atelier Control Panel */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-bronze">
              SKU · {selectedVariant?.sku ?? product.slug.toUpperCase()}
            </span>
            {reviewCount > 0 && (
              <a
                href="#reviews"
                className="inline-flex items-center gap-2 text-xs text-fg-secondary transition-colors hover:text-fg"
              >
                <StarRating value={Math.round(rating)} size="sm" readonly />
                <span className="font-mono font-semibold tabular-nums text-fg">
                  {rating.toFixed(1)}
                </span>
                <span className="underline-offset-4 hover:underline">
                  ({tReview("ratings", { count: reviewCount })})
                </span>
              </a>
            )}
          </div>

          <h1 className="mt-3 text-balance font-display text-3xl font-normal leading-[1.04] tracking-tight text-fg md:text-5xl">
            {displayName}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <p className="font-mono text-2xl font-semibold tabular-nums text-fg md:text-3xl">
              {formatPrice(price)}
            </p>
            {hasSale && (
              <>
                <p className="font-mono text-base tabular-nums text-fg-muted line-through">
                  {formatPrice(basePriceNum)}
                </p>
                <span className="rounded-[2px] border border-bronze/40 bg-bronze/10 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-bronze">
                  -{discountPct}%
                </span>
              </>
            )}
          </div>

          <div className="my-6 h-px bg-line" />

          {/* Color Swatches */}
          {colors.length > 0 && (
            <div className="mb-6">
              <p className="mb-3 font-mono text-xs uppercase tracking-wider text-fg-secondary">
                {t("colorLabel")} <span className="mx-1.5 text-fg-muted">/</span>{" "}
                <span className="text-fg">{localizeColorName(selectedColor, locale)}</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {colors.map((color) => {
                  const hex = product.variants.find((v) => v.color === color)?.colorHex;
                  const isSelected = selectedColor === color;
                  const colorLabel = localizeColorName(color, locale);
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => handleColorChange(color)}
                      title={colorLabel}
                      aria-label={colorLabel}
                      aria-pressed={isSelected}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px]"
                    >
                      <span
                        className={cn(
                          "block h-7 w-7 rounded-full border border-line-strong transition-transform duration-150",
                          isSelected
                            ? "scale-110 ring-1 ring-bronze ring-offset-2 ring-offset-canvas"
                            : "hover:scale-105"
                        )}
                        style={{ backgroundColor: resolveColorHex(color, hex) }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Matrix + Smart Fit Recommender */}
          <div className="mb-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-xs uppercase tracking-wider text-fg-secondary">
                {t("sizeLabel")}
                {selectedVariant && selectedVariant.stock > 0 && (
                  <span className="ml-2 font-mono text-[11px] normal-case tracking-normal text-fg-muted">
                    (
                    {selectedVariant.stock <= LOW_STOCK_THRESHOLD
                      ? t("lowStock", { count: selectedVariant.stock })
                      : locale === "en"
                        ? `${selectedVariant.stock} in stock`
                        : `Còn ${selectedVariant.stock} sản phẩm`}
                    )
                  </span>
                )}
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setFitOpen(true)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-bronze/40 bg-bronze/10 px-3.5 py-1 font-mono text-[11px] font-medium text-bronze transition-colors hover:bg-bronze/20"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locale === "en" ? "Smart Fit" : "Gợi ý size AI"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex min-h-[44px] items-center gap-1 text-xs text-fg-secondary underline-offset-4 transition-colors hover:text-fg hover:underline"
                >
                  <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("sizeGuideLink")}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {availableSizes.map((variant) => {
                const isSelected = selectedSize === variant.size;
                const outOfStock = variant.stock === 0;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={outOfStock}
                    onClick={() => setSelectedSize(variant.size)}
                    aria-pressed={isSelected}
                    className={cn(
                      "min-h-[44px] min-w-[3.5rem] cursor-pointer rounded-[2px] border px-4 py-2 font-mono text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 ease-out-ui active:scale-95",
                      isSelected
                        ? "border-cta bg-cta text-cta-fg"
                        : "border-line bg-surface text-fg hover:border-line-strong",
                      outOfStock && "cursor-not-allowed opacity-35 line-through"
                    )}
                  >
                    {variant.size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Atelier Monogramming / Personalized Embroidery */}
          <AtelierMonogramStudio
            enabled={monogramEnabled}
            onToggle={setMonogramEnabled}
            value={monogramConfig}
            onChange={setMonogramConfig}
          />

          {/* Quantity + Primary CTA */}
          <div className="mb-3 flex items-stretch gap-3">
            <div className="flex shrink-0 items-center rounded-[2px] border border-line bg-surface">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={safeQty <= 1}
                aria-label={t("quantityDecrease")}
                className="flex min-h-[48px] min-w-[44px] cursor-pointer items-center justify-center text-fg-secondary transition-colors hover:text-fg disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span
                aria-live="polite"
                aria-label={t("quantityLabel")}
                className="w-8 text-center font-mono text-sm font-semibold tabular-nums text-fg"
              >
                {safeQty}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(q + 1, maxQty))}
                disabled={safeQty >= maxQty}
                aria-label={t("quantityIncrease")}
                className="flex min-h-[48px] min-w-[44px] cursor-pointer items-center justify-center text-fg-secondary transition-colors hover:text-fg disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              ref={addToCartRef}
              type="button"
              onClick={handleAddToCart}
              disabled={!selectedVariant || selectedVariant.stock === 0 || isAdding}
              aria-busy={isAdding}
              className="btn-primary min-h-[48px] flex-1 gap-2 py-3.5"
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{t("added")}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {!selectedVariant || selectedVariant.stock === 0
                      ? t("soldOut")
                      : t("addToCart")}
                  </span>
                </>
              )}
            </button>
          </div>
          <p className="sr-only" aria-live="polite">
            {liveMessage}
          </p>

          {/* Buy Now + Wishlist + Compare */}
          <div className="flex items-stretch gap-2.5">
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={!selectedVariant || selectedVariant.stock === 0 || isBuying}
              aria-busy={isBuying}
              className="btn-secondary min-h-[48px] flex-1 gap-2 py-3.5"
            >
              <Zap className="h-4 w-4 text-bronze" aria-hidden="true" />
              <span>{t("buyNow")}</span>
            </button>

            <button
              type="button"
              onClick={handleWishlist}
              aria-label={locale === "en" ? "Save to wishlist" : "Yêu thích"}
              aria-pressed={wishlisted}
              className={cn(
                "flex min-h-[48px] min-w-[48px] items-center justify-center rounded-[2px] border transition-[background-color,border-color,color,transform] duration-150 active:scale-95",
                wishlisted
                  ? "border-cta bg-cta text-cta-fg"
                  : "border-line bg-surface text-fg hover:border-line-strong"
              )}
            >
              <Heart className={cn("h-4 w-4", wishlisted && "fill-current")} />
            </button>

            <button
              type="button"
              onClick={handleCompare}
              aria-label={inCompare ? tProduct("removeCompare") : tProduct("compare")}
              aria-pressed={inCompare}
              className={cn(
                "flex min-h-[48px] min-w-[48px] items-center justify-center rounded-[2px] border transition-[background-color,border-color,color,transform] duration-150 active:scale-95",
                inCompare
                  ? "border-cta bg-cta text-cta-fg"
                  : "border-line bg-surface text-fg hover:border-line-strong"
              )}
            >
              <Scale className="h-4 w-4" />
            </button>
          </div>

          {/* Trust Specs */}
          <div className="mt-6 grid grid-cols-3 gap-2.5">
            {[
              { icon: Truck, label: t("trustShip") },
              { icon: Undo2, label: t("trustReturn") },
              { icon: ShieldCheck, label: t("trustAuth") },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-2 rounded-[2px] border border-line bg-surface px-2.5 py-4 text-center"
              >
                <Icon className="h-5 w-5 text-bronze" aria-hidden="true" />
                <p className="text-[11px] font-medium leading-snug text-fg-secondary">{label}</p>
              </div>
            ))}
          </div>

          {/* Accordions */}
          <div className="mt-8 border-t border-line">
            <AccordionItem
              id="pd-desc"
              title={t("descTitle")}
              open={openAccordion === 0}
              onToggle={() => setOpenAccordion(openAccordion === 0 ? -1 : 0)}
            >
              <p className="whitespace-pre-line">{displayDescription}</p>
            </AccordionItem>

            <AccordionItem
              id="pd-material"
              title={t("materialCareTitle")}
              open={openAccordion === 1}
              onToggle={() => setOpenAccordion(openAccordion === 1 ? -1 : 1)}
            >
              {displayMaterial && (
                <p>
                  <span className="font-semibold text-fg">{t("materialLabel")}: </span>
                  {displayMaterial}
                </p>
              )}
              <p>{t("careText")}</p>
            </AccordionItem>

            <AccordionItem
              id="pd-shipping"
              title={t("shippingReturnsTitle")}
              open={openAccordion === 2}
              onToggle={() => setOpenAccordion(openAccordion === 2 ? -1 : 2)}
            >
              <p>{t("shippingText")}</p>
              <p>{t("returnsText")}</p>
            </AccordionItem>
          </div>
        </div>
      </div>

      {/* Floating Liquid Glass Sticky Dock */}
      <StickyAddCart
        visible={showStickyBar}
        productName={displayName}
        variantSummary={[localizeColorName(selectedColor, locale), selectedSize]
          .filter(Boolean)
          .join(" · ")}
        price={price}
        onAdd={handleAddToCart}
        disabled={!selectedVariant || selectedVariant.stock === 0 || isAdding}
        added={added}
      />

      {/* Smart Fit Recommender */}
      <SmartFitRecommender
        open={fitOpen}
        onOpenChange={setFitOpen}
        categoryId={product.categoryId}
        availableSizes={availableSizes.filter((v) => v.stock > 0).map((v) => v.size)}
        onSelectSize={(size) => {
          setSelectedSize(size);
          toast.success(locale === "en" ? `Selected size ${size}` : `Đã chọn size ${size}`);
        }}
      />

      {/* Classic Size Guide Modal */}
      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        categoryId={product.categoryId}
      />
    </>
  );
}

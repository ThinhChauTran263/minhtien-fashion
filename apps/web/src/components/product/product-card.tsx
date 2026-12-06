"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Check, Eye, Heart, Scale, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";
import { cn, formatPrice } from "@/lib/utils";
import {
  localizeCategoryName,
  localizeColorName,
  localizeProductName,
} from "@/lib/catalog-i18n";
import { resolveProductImage } from "@/lib/catalog-media";
import { trackAddToCart } from "@/lib/analytics";
import { userApi } from "@/lib/api";
import { useCartMutations } from "@/hooks/use-cart-mutations";
import { useAuthStore } from "@/stores/auth-store";
import { useCartStore, type LocalCartItem } from "@/stores/cart-store";
import { useCompareStore } from "@/stores/compare-store";
import { useUiStore } from "@/stores/ui-store";

export interface ProductCardVariant {
  id?: string;
  size?: string;
  color?: string;
  colorHex?: string;
  stock?: number;
  price?: number | string | null;
  images?: string[];
}

export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  thumbnail?: string;
  image?: string;
  images?: string[];
  basePrice?: number | string;
  salePrice?: number | string | null;
  price?: number | string;
  isNew?: boolean;
  isFeatured?: boolean;
  category?: { name: string } | string;
  material?: string | null;
  variants?: ProductCardVariant[];
  sizes?: string[];
  colors?: string[];
}

interface Props {
  product: ProductCardData;
  compact?: boolean;
  initialWishlisted?: boolean;
}

function unique(values: Array<string | undefined>) {
  return Array.from(new Set(values.filter(Boolean) as string[]));
}

const COLOR_HEX: Array<[string, string]> = [
  ["xanh lá", "#4d7c5f"],
  ["rêu", "#5f6f52"],
  ["olive", "#556146"],
  ["đen", "#14161d"],
  ["trắng", "#f4f5f7"],
  ["trang", "#f4f5f7"],
  ["navy", "#1e3a8a"],
  ["xanh", "#3b6ea5"],
  ["xám", "#8b92a5"],
  ["xam", "#8b92a5"],
  ["ghi", "#9ca3af"],
  ["nâu", "#7a5c3e"],
  ["nau", "#7a5c3e"],
  ["be", "#dcc9a3"],
  ["kem", "#efe4c8"],
  ["đỏ", "#b91c1c"],
  ["do", "#b91c1c"],
  ["hồng", "#e8a0b0"],
  ["vàng", "#d9a514"],
  ["cam", "#c2703d"],
];

export function resolveColorHex(name: string, providedHex?: string): string {
  if (providedHex && /^#[0-9a-f]{3,8}$/i.test(providedHex.trim())) {
    return providedHex.trim();
  }
  const lower = name.toLowerCase();
  return COLOR_HEX.find(([key]) => lower.includes(key))?.[1] ?? "#8B92A5";
}

const QUICK_SIZES = ["S", "M", "L", "XL"];

export function ProductCard({ product, compact = false, initialWishlisted = false }: Props) {
  const t = useTranslations("product");
  const tl = useTranslations("listing");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname() || "/";

  const addCompare = useCompareStore((s) => s.add);
  const removeCompare = useCompareStore((s) => s.remove);
  const inCompare = useCompareStore((s) => s.has(product.id));
  const openCartDrawer = useUiStore((s) => s.openCartDrawer);
  const openQuickView = useUiStore((s) => s.openQuickView);
  const { addCartItem } = useCartMutations();

  const [selectedColor, setSelectedColor] = useState<string | null>(() => {
    const first = product.variants?.find((v) => (v.stock ?? 1) > 0) ?? product.variants?.[0];
    return first?.color ?? product.colors?.[0] ?? null;
  });
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [imageCrossfading, setImageCrossfading] = useState(false);
  const [justAddedSize, setJustAddedSize] = useState<string | null>(null);

  const basePrice = Number(product.basePrice ?? product.price ?? 0);
  const salePrice =
    product.salePrice === null || product.salePrice === undefined ? null : Number(product.salePrice);
  const hasSale = Boolean(salePrice && salePrice < basePrice);
  const displayPrice = Number(salePrice ?? basePrice);
  const discount = hasSale ? Math.round(((basePrice - salePrice!) / basePrice) * 100) : 0;

  const rawCategoryName =
    typeof product.category === "string"
      ? product.category
      : product.category?.name ?? t("categoryFallback");
  const categoryName = localizeCategoryName(rawCategoryName, locale);
  const displayName = localizeProductName(product.slug, product.name, locale);

  const variantColors = unique(product.variants?.map((v) => v.color) ?? []);
  const colors = variantColors.length > 0 ? variantColors : product.colors ?? [];
  const sizes =
    product.sizes && product.sizes.length > 0
      ? product.sizes
      : unique(product.variants?.map((v) => v.size) ?? []);
  const stock = product.variants?.reduce((sum, v) => sum + Number(v.stock ?? 0), 0);

  const activeColorVariant = product.variants?.find(
    (v) => v.color === selectedColor && v.images && v.images.length > 0
  );
  const primaryImage = resolveProductImage(
    activeColorVariant?.images?.[0] ?? product.thumbnail ?? product.image,
    product.slug
  );
  const secondaryRaw = product.images?.[1];
  const secondaryImage = secondaryRaw
    ? resolveProductImage(secondaryRaw, product.slug)
    : null;
  const hasSecondaryAngle = Boolean(secondaryImage && secondaryImage !== primaryImage);

  const colorDots = colors.slice(0, 3);
  const extraColorsCount = Math.max(0, colors.length - colorDots.length);
  const displaySizes = (sizes.length > 0 ? sizes : QUICK_SIZES).slice(0, 4);

  const handleColorSelect = (e: MouseEvent, color: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (color === selectedColor) return;
    setImageCrossfading(true);
    setSelectedColor(color);
    window.setTimeout(() => setImageCrossfading(false), 180);
  };

  const handleQuickAddSize = async (e: MouseEvent, size: string) => {
    e.preventDefault();
    e.stopPropagation();

    const matchingVariant =
      product.variants?.find(
        (v) =>
          v.id &&
          v.size === size &&
          (selectedColor ? v.color === selectedColor : true) &&
          (v.stock ?? 0) > 0
      ) ??
      product.variants?.find((v) => v.id && v.size === size && (v.stock ?? 0) > 0);

    if (!matchingVariant || !matchingVariant.id) {
      openQuickView(product.slug);
      return;
    }

    const itemPrice = Number(matchingVariant.price ?? displayPrice);
    const item: LocalCartItem = {
      variantId: matchingVariant.id,
      productId: product.id,
      productName: displayName,
      productSlug: product.slug,
      thumbnail: primaryImage,
      size: matchingVariant.size ?? size,
      color: matchingVariant.color ?? selectedColor ?? "",
      price: itemPrice,
      quantity: 1,
      maxStock: matchingVariant.stock ?? 10,
    };

    if (useAuthStore.getState().isAuthenticated) {
      addCartItem.mutate(item);
    } else {
      useCartStore.getState().addItem(item);
    }

    trackAddToCart(item);
    setJustAddedSize(size);
    openCartDrawer();
    window.setTimeout(() => setJustAddedSize(null), 1400);
  };

  const handleWishlist = async (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (wishlistBusy) return;

    if (!useAuthStore.getState().isAuthenticated) {
      await useAuthStore.getState().hydrate();
    }
    if (!useAuthStore.getState().isAuthenticated) {
      toast.info(
        locale === "en"
          ? "Sign in to save pieces to your wishlist."
          : "Đăng nhập để lưu sản phẩm yêu thích."
      );
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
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
      toast.error(locale === "en" ? "Could not update wishlist" : "Không thể cập nhật yêu thích");
    } finally {
      setWishlistBusy(false);
    }
  };

  const toggleCompare = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCompare) {
      removeCompare(product.id);
      return;
    }
    const added = addCompare({
      id: product.id,
      slug: product.slug,
      name: displayName,
      price: displayPrice,
      image: primaryImage,
      category: categoryName,
      material: product.material,
      sizes,
      colors,
      stock,
    });
    if (!added) toast.error(t("compareLimit"));
    else toast.success(locale === "en" ? "Added to compare" : "Đã thêm vào so sánh");
  };

  const handleOpenQuickView = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(product.slug);
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[2px] border border-line bg-surface transition-[border-color] duration-200 ease-out-ui [@media(hover:hover)_and_(pointer:fine)]:hover:border-line-strong">
      {/* Gallery Frame */}
      <div className="relative aspect-[3/4] overflow-hidden bg-elevated">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <Image
            src={primaryImage}
            alt={displayName}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className={cn(
              "object-cover transition-[transform,opacity,filter] duration-500 ease-editorial",
              imageCrossfading ? "opacity-75 blur-[2px]" : "opacity-100 blur-0",
              "[@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
            )}
          />
          {hasSecondaryAngle && secondaryImage && (
            <Image
              src={secondaryImage}
              alt=""
              aria-hidden="true"
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
              className="object-cover opacity-0 transition-opacity duration-500 ease-editorial [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Top-left editorial badges */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex flex-col items-start gap-1">
          {hasSale && (
            <span className="rounded-[2px] bg-cta px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums tracking-wider text-cta-fg">
              -{discount}%
            </span>
          )}
          {product.isNew === true && (
            <span className="rounded-[2px] border border-line bg-surface/90 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-fg backdrop-blur-md">
              {tl("badgeNew")}
            </span>
          )}
        </div>

        {/* Top-right action cluster (>=44px touch targets) */}
        <div className="absolute right-2 top-2 z-10 flex flex-col gap-1">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={locale === "en" ? "Save to wishlist" : "Yêu thích"}
            aria-pressed={wishlisted}
            className={cn(
              "flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border backdrop-blur-md transition-[background-color,border-color,color,transform] duration-150 ease-out-ui active:scale-95",
              wishlisted
                ? "border-cta bg-cta text-cta-fg"
                : "border-line bg-surface/90 text-fg [@media(hover:hover)_and_(pointer:fine)]:hover:border-line-strong [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface"
            )}
          >
            <Heart className={cn("h-4 w-4", wishlisted && "fill-current")} />
          </button>

          <button
            type="button"
            onClick={toggleCompare}
            aria-label={inCompare ? t("removeCompare") : t("compare")}
            aria-pressed={inCompare}
            title={inCompare ? t("removeCompare") : t("compare")}
            className={cn(
              "flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border backdrop-blur-md transition-[background-color,border-color,color,opacity,transform] duration-150 ease-out-ui active:scale-95",
              inCompare
                ? "border-cta bg-cta text-cta-fg opacity-100"
                : "border-line bg-surface/90 text-fg md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:hover:border-line-strong"
            )}
          >
            <Scale className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleOpenQuickView}
            aria-label={locale === "en" ? "Quick view" : "Xem nhanh"}
            title={locale === "en" ? "Quick view" : "Xem nhanh"}
            className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-surface/90 text-fg backdrop-blur-md transition-[background-color,border-color,color,opacity,transform] duration-150 ease-out-ui active:scale-95 md:flex md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:hover:border-line-strong"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>

        {/* Desktop hover Quick-Add Size Bar */}
        <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-10 hidden translate-y-2 opacity-0 transition-[transform,opacity] duration-200 ease-out-ui md:block md:group-hover:pointer-events-auto md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:pointer-events-auto md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
          <div className="liquid-glass rounded-[2px] p-2">
            <div className="mb-1.5 flex items-center justify-between px-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-fg-secondary">
                {locale === "en" ? "Quick Add" : "Thêm nhanh"}
              </span>
              <ShoppingBag className="h-3 w-3 text-bronze" aria-hidden="true" />
            </div>
            <div className="grid grid-cols-4 gap-1">
              {displaySizes.map((size) => {
                const variantForSize = product.variants?.find(
                  (v) => v.size === size && (selectedColor ? v.color === selectedColor : true)
                );
                const outOfStock = variantForSize ? (variantForSize.stock ?? 0) <= 0 : false;
                const isAdded = justAddedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={outOfStock}
                    onClick={(e) => handleQuickAddSize(e, size)}
                    className={cn(
                      "flex min-h-[36px] items-center justify-center rounded-[2px] border font-mono text-[11px] font-medium transition-[background-color,border-color,color,transform] duration-150 ease-out-ui active:scale-95",
                      isAdded
                        ? "border-cta bg-cta text-cta-fg"
                        : "border-line bg-canvas/80 text-fg [@media(hover:hover)_and_(pointer:fine)]:hover:border-cta [@media(hover:hover)_and_(pointer:fine)]:hover:bg-cta [@media(hover:hover)_and_(pointer:fine)]:hover:text-cta-fg",
                      outOfStock && "cursor-not-allowed opacity-35 line-through"
                    )}
                  >
                    {isAdded ? <Check className="h-3.5 w-3.5" /> : size}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Metadata & Mobile Quick-Add */}
      <div className="flex flex-1 flex-col justify-between border-t border-line p-3.5 sm:p-4">
        <div>
          {!compact && categoryName && (
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg-muted">
              {categoryName}
            </p>
          )}
          <Link href={`/products/${product.slug}`} className="mt-1 block">
            <h3 className="line-clamp-2 font-display text-lg font-medium leading-snug text-fg transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-bronze sm:text-xl" title={displayName}>
              {displayName}
            </h3>
          </Link>

          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <span className="font-mono text-sm font-semibold tabular-nums text-fg sm:text-base">
              {formatPrice(displayPrice)}
            </span>
            {hasSale && (
              <span className="font-mono text-xs tabular-nums text-fg-muted line-through">
                {formatPrice(basePrice)}
              </span>
            )}
          </div>
        </div>

        {/* Interactive color dots + Mobile Quick-Add trigger */}
        <div className="mt-3 flex items-center justify-between gap-2 pt-1">
          {colorDots.length > 0 ? (
            <div
              className="flex min-w-0 flex-nowrap items-center gap-0.5"
              role="group"
              aria-label={locale === "en" ? "Colors" : "Màu sắc"}
            >
              {colorDots.map((color) => {
                const variantHex = product.variants?.find((v) => v.color === color)?.colorHex;
                const active = selectedColor === color;
                const colorLabel = localizeColorName(color, locale);
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={(e) => handleColorSelect(e, color)}
                    title={colorLabel}
                    aria-label={colorLabel}
                    aria-pressed={active}
                    className="relative flex h-8 w-6 shrink-0 items-center justify-center rounded-[2px] sm:w-8"
                  >
                    <span
                      className={cn(
                        "block h-3.5 w-3.5 rounded-full border border-line-strong transition-transform duration-150",
                        active && "scale-125 ring-1 ring-bronze ring-offset-2 ring-offset-surface"
                      )}
                      style={{ backgroundColor: resolveColorHex(color, variantHex) }}
                    />
                  </button>
                );
              })}
              {extraColorsCount > 0 && (
                <span className="ml-0.5 font-mono text-[10px] tabular-nums text-fg-muted">
                  +{extraColorsCount}
                </span>
              )}
            </div>
          ) : (
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg-muted">
              Maison
            </span>
          )}

          {/* Mobile >=44px quick-add/view pill */}
          <button
            type="button"
            onClick={handleOpenQuickView}
            aria-label={`${locale === "en" ? "Quick add" : "Chọn nhanh"} ${displayName}`}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-elevated px-3 font-mono text-[11px] font-medium text-fg transition-[background-color,border-color,transform] duration-150 active:scale-95 md:hidden"
          >
            <ShoppingBag className="h-4 w-4 text-bronze" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

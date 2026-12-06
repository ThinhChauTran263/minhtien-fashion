"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Search, X } from "lucide-react";
import { productApi } from "@/lib/api";
import {
  localizeCategoryName,
  localizeProductName,
  normalizeSearchQueryForApi,
} from "@/lib/catalog-i18n";
import { PRODUCT_MEDIA_MAP, resolveProductImage } from "@/lib/catalog-media";
import { useUiStore } from "@/stores/ui-store";
import { formatPrice } from "@/lib/utils";

interface SearchProduct {
  id: string;
  slug: string;
  name: string;
  thumbnail?: string | null;
  basePrice: string | number;
  salePrice?: string | number | null;
  category?: { name: string } | string | null;
}

const CURATED_FALLBACK: SearchProduct[] = [
  {
    id: "curated-1",
    slug: "polo-premium-navy",
    name: "Polo Premium Navy",
    thumbnail: PRODUCT_MEDIA_MAP["polo-premium-navy"],
    basePrice: 389000,
    salePrice: 329000,
    category: { name: "Áo Polo" },
  },
  {
    id: "curated-2",
    slug: "so-mi-oxford-xanh",
    name: "Sơ Mi Oxford Xanh",
    thumbnail: PRODUCT_MEDIA_MAP["so-mi-oxford-xanh"],
    basePrice: 499000,
    salePrice: 429000,
    category: { name: "Áo Sơ Mi" },
  },
  {
    id: "curated-3",
    slug: "so-mi-linen-be",
    name: "Sơ Mi Linen Be",
    thumbnail: PRODUCT_MEDIA_MAP["so-mi-linen-be"],
    basePrice: 529000,
    salePrice: null,
    category: { name: "Áo Sơ Mi" },
  },
  {
    id: "curated-4",
    slug: "ao-khoac-bomber-olive",
    name: "Áo Khoác Bomber Olive",
    thumbnail: PRODUCT_MEDIA_MAP["ao-khoac-bomber-olive"],
    basePrice: 799000,
    salePrice: 699000,
    category: { name: "Áo Khoác" },
  },
];

const TRENDING_TERMS_VI = [
  "Polo Piqué",
  "Sơ Mi Oxford",
  "Sơ Mi Linen",
  "Áo Thun Đen",
  "Sweatshirt",
  "Bomber Olive",
];

const TRENDING_TERMS_EN = [
  "Polo Piqué",
  "Oxford Shirt",
  "Linen Shirt",
  "Heavyweight Tee",
  "Sweatshirt",
  "Bomber Jacket",
];

/**
 * Dior / Celine-inspired Full-Width Editorial Search Curtain.
 * Drops gracefully from the top bar with borderless search input, curated trend pills,
 * serif Maison collection links, and a live visual product gallery.
 */
export function CommandPalette() {
  const t = useTranslations("nav");
  const tf = useTranslations("footer");
  const locale = useLocale();
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const open = useUiStore((s) => s.commandPaletteOpen);
  const setOpen = useUiStore((s) => s.setCommandPaletteOpen);

  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [featured, setFeatured] = useState<SearchProduct[]>(CURATED_FALLBACK);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const collections = useMemo(
    () => [
      { label: t("collared"), href: "/ao-co-co" },
      { label: t("roundneck"), href: "/ao-co-tron" },
      { label: t("allProducts"), href: "/products" },
      { label: t("tailoring"), href: "/dat-may" },
      { label: tf("flashSale"), href: "/flash-sale" },
      { label: t("sizeGuide"), href: "/size-guide" },
    ],
    [t, tf]
  );

  // Silent power-user keyboard shortcuts (Cmd/Ctrl+K, /, Esc) — zero dev chrome shown
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
        return;
      }

      if (e.key === "/" && !open) {
        const active = document.activeElement as HTMLElement | null;
        const isTyping =
          active &&
          (active.tagName === "INPUT" ||
            active.tagName === "TEXTAREA" ||
            active.tagName === "SELECT" ||
            active.isContentEditable);
        if (!isTyping) {
          e.preventDefault();
          setOpen(true);
        }
      }

      if (e.key === "Escape" && open) {
        e.preventDefault();
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, setOpen]);

  // Focus input, lock scroll, and hydrate live curated products once opened
  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
      setSearching(false);
      return;
    }

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let cancelled = false;
    productApi
      .getAll({ limit: 4, featured: true })
      .then(({ data }) => {
        if (cancelled) return;
        const list = data?.data?.items ?? data?.data;
        if (Array.isArray(list) && list.length > 0) {
          setFeatured(list.slice(0, 4));
        }
      })
      .catch(() => {
        // Keep curated fallback silently
      });

    return () => {
      cancelled = true;
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Live debounced product search
  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(async () => {
      try {
        const apiQuery = normalizeSearchQueryForApi(trimmed);
        const { data } = await productApi.search(apiQuery);
        if (!cancelled) {
          const list = Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.data?.items)
              ? data.data.items
              : [];
          setResults(list.slice(0, 4));
        }
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, open]);

  if (!mounted) return null;

  const trimmedQuery = query.trim();
  const isSearchMode = trimmedQuery.length >= 2;
  const visibleProducts = isSearchMode ? results : featured;
  const trendingTerms = locale === "en" ? TRENDING_TERMS_EN : TRENDING_TERMS_VI;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedQuery) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmedQuery)}`);
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[150]"
          role="dialog"
          aria-modal="true"
          aria-label={t("search")}
        >
          {/* Airy Luxury Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.24, ease: [0.23, 1, 0.32, 1] }}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/35 backdrop-blur-sm"
          />

          {/* Full-Width Parisian Editorial Search Curtain */}
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { y: "-100%", opacity: 0.8 }}
            animate={reducedMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { y: "-100%", opacity: 0.8 }}
            transition={{ duration: reducedMotion ? 0.14 : 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-h-[86dvh] w-full overflow-y-auto border-b border-line bg-canvas text-fg shadow-2xl"
          >
            <div className="mx-auto max-w-wide px-5 pb-9 pt-4 sm:px-8 md:pb-11 md:pt-5">
              {/* Top Minimal Maison Bar */}
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-bronze">
                  {locale === "en"
                    ? "MAISON MINH TIEN · SEARCH"
                    : "MINH TIẾN · TÌM KIẾM"}
                </span>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t("closeSearch")}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] text-fg-secondary transition-colors hover:bg-tint hover:text-fg"
                >
                  <X className="h-5 w-5 stroke-[1.5]" aria-hidden="true" />
                </button>
              </div>

              {/* Borderless Architectural Search Input (ZERO focus box outline) */}
              <form
                onSubmit={handleSubmit}
                className="mt-2.5 flex items-center gap-3 border-b border-line-strong pb-2.5 transition-colors focus-within:border-fg sm:gap-4 sm:pb-3"
              >
                <Search
                  className="h-5 w-5 shrink-0 stroke-[1.5] text-fg-muted"
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    locale === "en"
                      ? "What are you looking for?"
                      : "Bạn đang tìm kiếm thiết kế nào?"
                  }
                  aria-label={t("search")}
                  className="min-h-[42px] w-full border-0 bg-transparent font-display text-xl font-normal tracking-wide text-fg !outline-none !ring-0 !ring-offset-0 placeholder:text-fg-muted/75 focus:!outline-none focus:!ring-0 focus-visible:!outline-none focus-visible:!ring-0 sm:text-2xl [&::-webkit-search-cancel-button]:hidden"
                />

                {query.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                    aria-label={locale === "en" ? "Clear search" : "Xóa từ khóa"}
                    className="inline-flex min-h-[40px] shrink-0 items-center px-2 font-mono text-[10px] uppercase tracking-[0.18em] text-fg-muted transition-colors hover:text-fg"
                  >
                    {locale === "en" ? "Clear" : "Xóa"}
                  </button>
                )}

                {trimmedQuery.length > 0 && (
                  <button
                    type="submit"
                    className="hidden min-h-[40px] shrink-0 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-fg transition-colors hover:text-bronze sm:inline-flex"
                  >
                    <span>{locale === "en" ? "Search" : "Tìm"}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </form>

              {/* Editorial Trending Quick-Search Pills */}
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.22em] text-fg-muted">
                  {locale === "en" ? "Trending" : "Tìm kiếm phổ biến"}:
                </span>
                {trendingTerms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      inputRef.current?.focus();
                    }}
                    className="inline-flex min-h-[32px] items-center rounded-[2px] border border-line bg-surface px-3 font-mono text-[11px] tracking-wider text-fg-secondary transition-colors hover:border-fg hover:text-fg"
                  >
                    {term}
                  </button>
                ))}
              </div>

              {/* Two-Column Dior Editorial Directory + Visual Product Gallery */}
              <div className="mt-5 grid grid-cols-1 gap-6 border-t border-line pt-5 lg:grid-cols-[200px_1fr] lg:gap-10">
                {/* Left Column: Clean Maison Collections (zero raw URL paths) */}
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-fg-muted">
                    {locale === "en" ? "Maison Directory" : "Danh Mục Chính"}
                  </p>
                  <nav className="mt-2.5 flex flex-wrap gap-x-6 gap-y-0.5 lg:flex-col lg:gap-0">
                    {collections.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="group inline-flex min-h-[38px] items-center justify-between gap-3 font-display text-lg font-normal text-fg-secondary transition-colors hover:text-fg"
                      >
                        <span>{item.label}</span>
                        <ArrowRight
                          className="hidden h-3.5 w-3.5 text-bronze opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0.5 group-hover:opacity-100 lg:inline"
                          aria-hidden="true"
                        />
                      </Link>
                    ))}
                  </nav>
                </div>

                {/* Right Column: Live Visual Studio Product Grid */}
                <div>
                  <div className="mb-3.5 flex items-center justify-between gap-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-fg-muted">
                      {isSearchMode
                        ? searching
                          ? t("searching")
                          : locale === "en"
                            ? `Results for “${trimmedQuery}”`
                            : `Kết quả cho “${trimmedQuery}”`
                        : locale === "en"
                          ? "Curated By The Maison"
                          : "Gợi Ý Tuyển Chọn"}
                    </p>

                    {isSearchMode && !searching && visibleProducts.length > 0 && (
                      <Link
                        href={`/search?q=${encodeURIComponent(trimmedQuery)}`}
                        onClick={() => setOpen(false)}
                        className="luxury-link min-h-[36px] text-[11px]"
                      >
                        <span>{t("viewAllResults")}</span>
                        <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>

                  {isSearchMode && searching ? (
                    <div className="grid max-w-[780px] grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
                      {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="space-y-2">
                          <div className="shimmer aspect-[3/4] w-full rounded-[2px]" />
                          <div className="shimmer h-4 w-3/4 rounded-[2px]" />
                          <div className="shimmer h-3 w-1/3 rounded-[2px]" />
                        </div>
                      ))}
                    </div>
                  ) : isSearchMode && visibleProducts.length === 0 ? (
                    <div className="rounded-[2px] border border-line bg-surface px-6 py-8 text-center">
                      <p className="font-display text-xl text-fg">{t("noResults")}</p>
                      <p className="mt-1.5 text-sm text-fg-secondary">
                        {locale === "en"
                          ? "Try another material or silhouette such as Polo, Oxford, Linen, or Bomber."
                          : "Thử từ khóa khác như Polo, Sơ mi Oxford, Linen hoặc Bomber."}
                      </p>
                    </div>
                  ) : (
                    <div className="grid max-w-[780px] grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
                      {visibleProducts.map((product) => {
                        const price = Number(product.salePrice ?? product.basePrice ?? 0);
                        const imgSrc = resolveProductImage(product.thumbnail, product.slug);
                        const rawCat =
                          typeof product.category === "string"
                            ? product.category
                            : product.category?.name;
                        const catLabel = rawCat
                          ? localizeCategoryName(rawCat, locale)
                          : undefined;
                        const displayName = localizeProductName(
                          product.slug,
                          product.name,
                          locale
                        );
                        return (
                          <Link
                            key={product.id}
                            href={`/products/${product.slug}`}
                            onClick={() => setOpen(false)}
                            className="group block pb-1"
                          >
                            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2px] border border-line bg-elevated">
                              <Image
                                src={imgSrc}
                                alt={displayName}
                                fill
                                sizes="(max-width: 640px) 45vw, 185px"
                                className="object-cover transition-transform duration-500 ease-editorial [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                              />
                            </div>
                            <div className="mt-2">
                              {catLabel && (
                                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-fg-muted">
                                  {catLabel}
                                </p>
                              )}
                              <p className="mt-0.5 truncate font-display text-base font-medium text-fg transition-colors group-hover:text-bronze">
                                {displayName}
                              </p>
                              <p className="mt-0.5 font-mono text-xs tabular-nums text-fg-secondary">
                                {formatPrice(price)}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

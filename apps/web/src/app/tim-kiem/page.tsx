"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { productApi } from "@/lib/api";
import { normalizeSearchQueryForApi } from "@/lib/catalog-i18n";
import { trackSearch } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { ProductCard, type ProductCardData } from "@/components/product/product-card";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet } from "@/components/ui/sheet";

const SIZES = ["S", "M", "L", "XL", "XXL"];

function SearchFallback() {
  const t = useTranslations("search");
  return (
    <div className="container-page py-12 font-mono text-sm text-fg-secondary">
      {t("searching")}
    </div>
  );
}

export default function SearchResultsPage() {
  return (
    <Suspense fallback={<SearchFallback />}>
      <SearchResultsContent />
    </Suspense>
  );
}

function SearchResultsContent() {
  const t = useTranslations("search");
  const tList = useTranslations("productList");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();

  const query = params.get("q") ?? "";
  const [inputValue, setInputValue] = useState(query);
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(false);
  const [desktopFiltersOpen, setDesktopFiltersOpen] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    setInputValue(query);
  }, [query]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    if (query.trim()) {
      trackSearch(query.trim());
    }
    productApi
      .getAll({ q: normalizeSearchQueryForApi(query), sort, limit: 48 })
      .then((res) => {
        if (!active) return;
        const items = res.data?.data?.items ?? res.data?.items ?? [];
        setProducts(items);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, sort]);

  const visibleProducts = useMemo(() => {
    if (!selectedSizes.length) return products;
    return products.filter((product) =>
      product.variants?.some(
        (variant) =>
          variant.size && selectedSizes.includes(variant.size) && (variant.stock ?? 0) > 0
      )
    );
  }, [products, selectedSizes]);

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((item) => item !== size) : [...prev, size]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  return (
    <div className="bg-canvas pb-20 text-fg">
      <div className="container-page pt-6 md:pt-10">
        <PageHeader
          overline={locale === "en" ? "Archive Search" : "Tìm Kiếm Bộ Sưu Tập"}
          title={t("title", { q: query || tCommon("all") })}
          action={
            <span className="font-mono text-sm font-semibold tabular-nums text-bronze">
              {loading
                ? "…"
                : `${visibleProducts.length} ${locale === "en" ? "results" : "kết quả"}`}
            </span>
          }
        />

        {/* Inline search bar */}
        <form onSubmit={handleSubmit} className="mt-6 flex gap-2.5">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-bronze"
              aria-hidden="true"
            />
            <input
              type="search"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                locale === "en"
                  ? "Search polo, oxford shirt, heavyweight tee..."
                  : "Tìm polo, áo sơ mi, áo thun..."
              }
              className="input min-h-[48px] pl-11 pr-4"
            />
          </div>
          <button type="submit" className="btn-primary min-h-[48px] px-6">
            {tCommon("search")}
          </button>
        </form>

        {/* Toolbar */}
        <div className="my-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
          <div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-line bg-surface px-4 text-xs font-medium uppercase tracking-wider text-fg md:hidden"
            >
              <SlidersHorizontal className="h-4 w-4 text-bronze" aria-hidden="true" />
              <span>{tList("filters")}</span>
            </button>

            <button
              type="button"
              onClick={() => setDesktopFiltersOpen((v) => !v)}
              aria-expanded={desktopFiltersOpen}
              className="hidden min-h-[44px] items-center gap-2 rounded-[2px] border border-line bg-surface px-4 text-xs font-medium uppercase tracking-wider text-fg transition-colors hover:border-line-strong md:inline-flex"
            >
              <SlidersHorizontal className="h-4 w-4 text-bronze" aria-hidden="true" />
              <span>{tList("filters")}</span>
            </button>
          </div>

          <label className="relative inline-flex items-center gap-2.5 text-sm">
            <span className="font-mono text-xs uppercase tracking-wider text-fg-muted">
              {tList("sortLabel")}
            </span>
            <span className="relative inline-flex items-center">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="min-h-[44px] cursor-pointer appearance-none rounded-[2px] border border-line bg-surface py-2 pl-4 pr-10 text-sm font-medium text-fg focus:border-bronze"
              >
                <option value="newest" className="bg-surface text-fg">
                  {tList("sortNewest")}
                </option>
                <option value="price_asc" className="bg-surface text-fg">
                  {tList("sortPriceAsc")}
                </option>
                <option value="price_desc" className="bg-surface text-fg">
                  {tList("sortPriceDesc")}
                </option>
                <option value="best_seller" className="bg-surface text-fg">
                  {tList("sortBestSeller")}
                </option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3.5 h-4 w-4 text-bronze"
                aria-hidden="true"
              />
            </span>
          </label>
        </div>

        {/* Active size chips */}
        {selectedSizes.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {selectedSizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => toggleSize(size)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-line-strong bg-elevated px-3.5 font-mono text-xs font-medium text-fg"
              >
                <span>Size {size}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedSizes([])}
              className="luxury-link ml-2 min-h-[44px]"
            >
              {tList("clearFilters")}
            </button>
          </div>
        )}

        <div className="flex gap-8">
          {desktopFiltersOpen && (
            <aside className="hidden w-60 shrink-0 md:block">
              <div className="sticky top-28 rounded-[2px] border border-line bg-surface p-5">
                <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-bronze">
                  {tList("sizeHeading")}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {SIZES.map((size) => {
                    const active = selectedSizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        aria-pressed={active}
                        className={cn(
                          "min-h-[44px] min-w-[3rem] rounded-[2px] border px-3 font-mono text-xs font-semibold transition-colors",
                          active
                            ? "border-cta bg-cta text-cta-fg"
                            : "border-line bg-surface text-fg hover:border-line-strong"
                        )}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          )}

          <div className="min-w-0 flex-1">
            {loading ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="aspect-[3/4] rounded-[2px]" />
                ))}
              </div>
            ) : visibleProducts.length === 0 ? (
              <EmptyState
                icon={<SearchX className="h-7 w-7" aria-hidden="true" />}
                title={t("noResults")}
                description={
                  locale === "en"
                    ? "Try a different keyword or browse our full collection."
                    : "Thử tìm với từ khoá khác hoặc khám phá toàn bộ bộ sưu tập."
                }
                action={
                  <button
                    type="button"
                    onClick={() => router.push("/products")}
                    className="btn-primary"
                  >
                    {tCommon("viewProducts")}
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Size Sheet */}
      <Sheet
        open={mobileFiltersOpen}
        onOpenChange={setMobileFiltersOpen}
        side="bottom"
        title={tList("filters")}
      >
        <div className="p-5">
          <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-bronze">
            {tList("sizeHeading")}
          </h3>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((size) => {
              const active = selectedSizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleSize(size)}
                  aria-pressed={active}
                  className={cn(
                    "min-h-[44px] min-w-[3.25rem] rounded-[2px] border px-3.5 font-mono text-xs font-semibold",
                    active
                      ? "border-cta bg-cta text-cta-fg"
                      : "border-line bg-surface text-fg"
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className="btn-primary mt-6 w-full"
          >
            {locale === "en" ? "Apply" : "Áp dụng"}
          </button>
        </div>
      </Sheet>
    </div>
  );
}

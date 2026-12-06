"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { productApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { ProductCard, type ProductCardData } from "@/components/product/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Sheet } from "@/components/ui/sheet";
import { PageHeader } from "@/components/ui/page-header";

const SIZES = ["S", "M", "L", "XL", "XXL"];
const COLORS = [
  { key: "colorBlack", value: "Đen", hex: "#14161D" },
  { key: "colorWhite", value: "Trắng", hex: "#F4F5F7" },
  { key: "colorNavy", value: "Xanh Navy", hex: "#1E3A8A" },
  { key: "colorGray", value: "Xám Melange", hex: "#8B92A5" },
];

const PAGE_LIMIT = 12;

function ProductCardSkeleton() {
  return (
    <div aria-hidden="true" className="rounded-[2px] border border-line bg-surface p-2">
      <Skeleton className="aspect-[3/4] rounded-[2px]" />
      <div className="space-y-2 px-2 pb-3 pt-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}

interface FilterPanelProps {
  collarType: string;
  onCollarChange: (value: string) => void;
  selectedSizes: string[];
  onToggleSize: (size: string) => void;
  selectedColors: string[];
  onToggleColor: (color: string) => void;
  onClearAll: () => void;
}

function FilterControls({
  collarType,
  onCollarChange,
  selectedSizes,
  onToggleSize,
  selectedColors,
  onToggleColor,
  onClearAll,
}: FilterPanelProps) {
  const t = useTranslations("productList");
  const tNav = useTranslations("nav");
  const locale = useLocale();

  const collarOptions = [
    { value: "", label: locale === "en" ? "All silhouettes" : "Tất cả phom áo" },
    { value: "CO_CO", label: tNav("collared") },
    { value: "CO_TRON", label: tNav("roundneck") },
  ];

  return (
    <div className="space-y-6">
      {/* Silhouette / Collar */}
      <div>
        <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-bronze">
          {locale === "en" ? "Silhouette" : "Kiểu cổ áo"}
        </h3>
        <div className="flex flex-col gap-1.5">
          {collarOptions.map((opt) => {
            const active = collarType === opt.value;
            return (
              <button
                key={opt.value || "all"}
                type="button"
                onClick={() => onCollarChange(opt.value)}
                aria-pressed={active}
                className={cn(
                  "flex min-h-[44px] items-center justify-between rounded-[2px] border px-3.5 text-left text-sm transition-[background-color,border-color,color] duration-150",
                  active
                    ? "border-cta bg-elevated font-medium text-fg"
                    : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
                )}
              >
                <span>{opt.label}</span>
                {active && <Check className="h-4 w-4 text-bronze" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sizes */}
      <div>
        <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-bronze">
          {t("sizeHeading")}
        </h3>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => {
            const active = selectedSizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() => onToggleSize(size)}
                aria-pressed={active}
                className={cn(
                  "min-h-[44px] min-w-[3rem] rounded-[2px] border px-3 font-mono text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-95",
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

      {/* Colors */}
      <div>
        <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-bronze">
          {t("colorHeading")}
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {COLORS.map((color) => {
            const active = selectedColors.includes(color.value);
            return (
              <button
                key={color.key}
                type="button"
                onClick={() => onToggleColor(color.value)}
                title={t(color.key)}
                aria-label={t(color.key)}
                aria-pressed={active}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px]"
              >
                <span
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full border border-line-strong transition-transform duration-150",
                    active
                      ? "scale-110 ring-1 ring-bronze ring-offset-2 ring-offset-surface"
                      : "hover:scale-105"
                  )}
                  style={{ backgroundColor: color.hex }}
                >
                  {active && (
                    <Check
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                      style={{ color: color.key === "colorWhite" ? "#0A0A0B" : "#F7F5F0" }}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <button type="button" onClick={onClearAll} className="luxury-link min-h-[44px]">
        {t("clearFilters")}
      </button>
    </div>
  );
}

function ProductListContent() {
  const t = useTranslations("productList");
  const tl = useTranslations("listing");
  const locale = useLocale();
  const searchParams = useSearchParams();

  const initialSort = searchParams.get("sort") || "newest";
  const initialCollar = searchParams.get("collarType") || "";

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [collarType, setCollarType] = useState(initialCollar);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    productApi
      .getAll({
        sort,
        page,
        limit: PAGE_LIMIT,
        collarType: collarType || undefined,
        sizes: selectedSizes.length ? selectedSizes.join(",") : undefined,
        colors: selectedColors.length ? selectedColors.join(",") : undefined,
      })
      .then((res) => {
        if (!active) return;
        const payload = res.data?.data ?? res.data ?? {};
        const list = payload.items ?? [];
        setProducts(list);
        setTotalPages(Math.max(1, Number(payload.totalPages ?? 1)));
        setTotalCount(Number(payload.total ?? list.length));
      })
      .catch(() => {
        if (!active) return;
        setProducts([]);
        setTotalPages(1);
        setTotalCount(0);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sort, page, collarType, selectedSizes, selectedColors]);

  const toggleSize = (size: string) => {
    setPage(1);
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const toggleColor = (color: string) => {
    setPage(1);
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const handleCollarChange = (val: string) => {
    setPage(1);
    setCollarType(val);
  };

  const clearAll = () => {
    setPage(1);
    setCollarType("");
    setSelectedSizes([]);
    setSelectedColors([]);
  };

  const activeFilterCount =
    selectedSizes.length + selectedColors.length + (collarType ? 1 : 0);

  return (
    <div className="bg-canvas pb-20 text-fg">
      <div className="container-page pt-6 md:pt-10">
        <PageHeader
          overline={tl("overline")}
          title={t("title")}
          description={tl("allDesc")}
          action={
            <p className="font-mono text-sm font-semibold tabular-nums text-bronze">
              {tl("count", { count: loading ? "…" : totalCount })}
            </p>
          }
        />

        {/* Toolbar */}
        <div className="my-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
          <div className="flex items-center gap-2">
            {/* Mobile Sheet trigger */}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className={cn(
                "inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border px-4 text-xs font-medium uppercase tracking-wider transition-colors md:hidden",
                activeFilterCount > 0
                  ? "border-cta bg-cta text-cta-fg"
                  : "border-line bg-surface text-fg"
              )}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>{t("filters")}</span>
              {activeFilterCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-[2px] bg-bronze px-1.5 font-mono text-[11px] font-bold text-on-accent">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Desktop Sidebar toggle */}
            <button
              type="button"
              onClick={() => setDesktopSidebarOpen((v) => !v)}
              aria-expanded={desktopSidebarOpen}
              className={cn(
                "hidden min-h-[44px] items-center gap-2 rounded-[2px] border px-4 text-xs font-medium uppercase tracking-wider transition-colors md:inline-flex",
                desktopSidebarOpen
                  ? "border-cta bg-elevated text-fg"
                  : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
              )}
            >
              <SlidersHorizontal className="h-4 w-4 text-bronze" aria-hidden="true" />
              <span>{t("filters")}</span>
              {activeFilterCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-[2px] bg-cta px-1.5 font-mono text-[11px] font-bold text-cta-fg">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          <label className="relative inline-flex items-center gap-2.5 text-sm">
            <span className="font-mono text-xs uppercase tracking-wider text-fg-muted">
              {t("sortLabel")}
            </span>
            <span className="relative inline-flex items-center">
              <select
                value={sort}
                onChange={(e) => {
                  setPage(1);
                  setSort(e.target.value);
                }}
                className="min-h-[44px] cursor-pointer appearance-none rounded-[2px] border border-line bg-surface py-2 pl-4 pr-10 text-sm font-medium text-fg transition-colors hover:border-line-strong focus:border-bronze"
              >
                <option value="newest" className="bg-surface text-fg">
                  {t("sortNewest")}
                </option>
                <option value="price_asc" className="bg-surface text-fg">
                  {t("sortPriceAsc")}
                </option>
                <option value="price_desc" className="bg-surface text-fg">
                  {t("sortPriceDesc")}
                </option>
                <option value="best_seller" className="bg-surface text-fg">
                  {t("sortBestSeller")}
                </option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3.5 h-4 w-4 text-bronze"
                aria-hidden="true"
              />
            </span>
          </label>
        </div>

        {/* Removable active filter chips */}
        {activeFilterCount > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {collarType && (
              <button
                type="button"
                onClick={() => handleCollarChange("")}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-line-strong bg-elevated px-3.5 font-mono text-xs font-medium text-fg transition-colors hover:border-cta"
              >
                <span>{collarType === "CO_CO" ? "Áo có cổ" : "Áo cổ tròn"}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            {selectedSizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => toggleSize(size)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-line-strong bg-elevated px-3.5 font-mono text-xs font-medium text-fg transition-colors hover:border-cta"
              >
                <span>Size {size}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ))}
            {selectedColors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => toggleColor(color)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-line-strong bg-elevated px-3.5 font-mono text-xs font-medium text-fg transition-colors hover:border-cta"
              >
                <span>{color}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ))}
            <button type="button" onClick={clearAll} className="luxury-link ml-2 min-h-[44px]">
              {t("clearFilters")}
            </button>
          </div>
        )}

        <div className="flex gap-8">
          {/* Desktop sticky sidebar */}
          {desktopSidebarOpen && (
            <aside className="hidden w-64 shrink-0 md:block">
              <div className="sticky top-28 rounded-[2px] border border-line bg-surface p-5">
                <FilterControls
                  collarType={collarType}
                  onCollarChange={handleCollarChange}
                  selectedSizes={selectedSizes}
                  onToggleSize={toggleSize}
                  selectedColors={selectedColors}
                  onToggleColor={toggleColor}
                  onClearAll={clearAll}
                />
              </div>
            </aside>
          )}

          {/* Product grid + pagination */}
          <div className="min-w-0 flex-1">
            {loading ? (
              <div
                className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"
                role="status"
                aria-label="Loading products"
              >
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
                <span className="sr-only">Loading products</span>
              </div>
            ) : products.length === 0 ? (
              <EmptyState
                icon={<SearchX className="h-7 w-7" aria-hidden="true" />}
                title={t("noProducts")}
                description={
                  locale === "en"
                    ? "Try clearing a filter or exploring another silhouette."
                    : "Hãy xoá bớt bộ lọc hoặc khám phá dòng sản phẩm khác."
                }
                action={
                  activeFilterCount > 0 ? (
                    <button type="button" onClick={clearAll} className="btn-secondary">
                      {t("clearFilters")}
                    </button>
                  ) : undefined
                }
              />
            ) : (
              <>
                <div className="grid animate-fadeIn grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav
                    aria-label="Pagination"
                    className="mt-10 flex items-center justify-center gap-2 border-t border-line pt-8"
                  >
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      aria-label={locale === "en" ? "Previous page" : "Trang trước"}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-surface text-fg transition-colors hover:border-line-strong disabled:pointer-events-none disabled:opacity-35"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const pNum = idx + 1;
                      const active = pNum === page;
                      return (
                        <button
                          key={pNum}
                          type="button"
                          onClick={() => setPage(pNum)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border font-mono text-xs font-semibold tabular-nums transition-colors",
                            active
                              ? "border-cta bg-cta text-cta-fg"
                              : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
                          )}
                        >
                          {pNum}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      aria-label={locale === "en" ? "Next page" : "Trang sau"}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-surface text-fg transition-colors hover:border-line-strong disabled:pointer-events-none disabled:opacity-35"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Draggable Liquid Glass Filter Sheet */}
      <Sheet
        open={mobileFiltersOpen}
        onOpenChange={setMobileFiltersOpen}
        side="bottom"
        title={t("filters")}
        description={tl("count", { count: totalCount })}
      >
        <div className="p-5">
          <FilterControls
            collarType={collarType}
            onCollarChange={handleCollarChange}
            selectedSizes={selectedSizes}
            onToggleSize={toggleSize}
            selectedColors={selectedColors}
            onToggleColor={toggleColor}
            onClearAll={clearAll}
          />
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className="btn-primary mt-6 w-full"
          >
            {locale === "en" ? `View ${totalCount} items` : `Xem ${totalCount} sản phẩm`}
          </button>
        </div>
      </Sheet>
    </div>
  );
}

export default function ProductListPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-10">
          <Skeleton className="mb-8 h-32 w-full rounded-[2px]" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      }
    >
      <ProductListContent />
    </Suspense>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard, type ProductCardData } from "@/components/product/product-card";
import { cn } from "@/lib/utils";

interface BentoCollectionProps {
  featured: ProductCardData[];
  newArrivals: ProductCardData[];
  catalog?: ProductCardData[];
}

type CategoryTabId = "all" | "collared" | "roundneck" | "atelier";

function classifyProduct(product: ProductCardData): Exclude<CategoryTabId, "all"> {
  const slug = product.slug.toLowerCase();
  const cat = (
    typeof product.category === "string"
      ? product.category
      : product.category?.name ?? ""
  ).toLowerCase();

  // Check round-neck & knitwear FIRST so "sweatshirt" / "t-shirt" never match "shirt"
  if (
    slug.includes("ao-thun") ||
    slug.includes("sweatshirt") ||
    slug.includes("hoodie") ||
    cat.includes("thun") ||
    cat.includes("t-shirt") ||
    cat.includes("tee") ||
    cat.includes("sweatshirt") ||
    cat.includes("hoodie")
  ) {
    return "roundneck";
  }
  if (
    slug.includes("polo") ||
    slug.includes("so-mi") ||
    cat.includes("polo") ||
    cat.includes("sơ mi") ||
    cat.includes("dress shirt")
  ) {
    return "collared";
  }
  return "atelier";
}

export function BentoCollection({ featured, newArrivals, catalog = [] }: BentoCollectionProps) {
  const t = useTranslations("home");
  const locale = useLocale();
  const reducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<CategoryTabId>("all");

  const merged = useMemo(() => {
    const out: ProductCardData[] = [];
    const seen = new Set<string>();
    for (const item of [...featured, ...newArrivals, ...catalog]) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        out.push(item);
      }
    }
    return out;
  }, [featured, newArrivals, catalog]);

  const tabs: Array<{ id: CategoryTabId; label: string; href: string }> = [
    { id: "all", label: locale === "en" ? "Curated Edit" : "Tuyển chọn", href: "/products" },
    { id: "collared", label: locale === "en" ? "Collared" : "Áo có cổ", href: "/ao-co-co" },
    { id: "roundneck", label: locale === "en" ? "Round-Neck" : "Áo cổ tròn", href: "/ao-co-tron" },
    { id: "atelier", label: locale === "en" ? "Outerwear & Objects" : "Khoác & Phụ kiện", href: "/products" },
  ];

  const displayed = useMemo(() => {
    if (activeTab === "all") return merged.slice(0, 4);
    const filtered = merged.filter((p) => classifyProduct(p) === activeTab);
    return (filtered.length > 0 ? filtered : merged).slice(0, 4);
  }, [activeTab, merged]);

  if (merged.length === 0) return null;

  const activeTabDef = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];

  return (
    <section
      aria-labelledby="bento-collection-heading"
      className="border-b border-line bg-canvas py-12 text-fg md:py-16"
    >
      <div className="container-page">
        <Reveal className="mb-8 flex flex-col gap-5 border-b border-line pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="overline-text">
              {locale === "en" ? "Curated Gallery" : t("featuredOverline")}
            </p>
            <h2
              id="bento-collection-heading"
              className="mt-2 font-display text-3xl font-normal text-fg md:text-5xl"
            >
              {t("featuredTitle")}
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end">
            <div
              role="tablist"
              aria-label={locale === "en" ? "Filter curated collection" : "Lọc bộ sưu tập"}
              className="flex flex-wrap items-center gap-1 sm:gap-2"
            >
              {tabs.map((tab) => {
                const selected = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "relative inline-flex min-h-[40px] items-center px-2.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors sm:px-3",
                      selected ? "text-fg" : "text-fg-muted hover:text-fg"
                    )}
                  >
                    <span>{tab.label}</span>
                    {selected && (
                      <motion.span
                        layoutId="bento-active-tab-line"
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-x-2.5 bottom-0 h-[1.5px] bg-bronze sm:inset-x-3"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <Link href={activeTabDef.href} className="luxury-link min-h-[40px] shrink-0">
              {t("viewAll")}
            </Link>
          </div>
        </Reveal>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6"
          >
            {displayed.map((product) => (
              <div key={product.id} className="h-full">
                <ProductCard product={product} />
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

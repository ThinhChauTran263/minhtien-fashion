"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRecentlyViewed } from "@/hooks/use-recently-viewed";
import { ProductCard } from "./product-card";

interface RecentlyViewedProps {
  /** ID sản phẩm hiện tại để loại khỏi danh sách */
  excludeId?: string;
  title?: string;
}

export function RecentlyViewed({ excludeId, title }: RecentlyViewedProps) {
  const t = useTranslations("product");
  const locale = useLocale();
  const { items } = useRecentlyViewed();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const filtered = items.filter((i) => i.id !== excludeId);
  if (filtered.length === 0) return null;

  return (
    <section className="mt-16 border-t border-line pt-12" aria-labelledby="recently-viewed-heading">
      <p className="overline-text">
        {locale === "en" ? "Archive History" : "Lịch Sử Đã Xem"}
      </p>
      <h2 id="recently-viewed-heading" className="mt-2 mb-6 font-display text-3xl font-normal text-fg">
        {title ?? t("recentlyViewedDefault")}
      </h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {filtered.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

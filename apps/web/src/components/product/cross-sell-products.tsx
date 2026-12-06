"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { productApi } from "@/lib/api";
import { ProductCard, type ProductCardData } from "./product-card";

export function CrossSellProducts({ productIds }: { productIds: string[] }) {
  const t = useTranslations("product");
  const firstProductId = productIds[0];
  const { data } = useQuery({
    queryKey: ["cross-sell", firstProductId],
    queryFn: () => productApi.getCrossSell(firstProductId, 4).then((res) => res.data.data),
    enabled: Boolean(firstProductId),
  });

  const products = Array.isArray(data) ? (data as ProductCardData[]) : [];
  if (products.length === 0) return null;

  return (
    <section className="mt-12 border-t border-line pt-10" aria-labelledby="cross-sell-heading">
      <p className="overline-text">Complete The Look</p>
      <h2 id="cross-sell-heading" className="mt-2 mb-6 font-display text-2xl font-normal text-fg md:text-3xl">
        {t("crossSellTitle")}
      </h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

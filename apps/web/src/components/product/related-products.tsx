"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { productApi } from "@/lib/api";
import { ProductCard, type ProductCardData } from "./product-card";

export function RelatedProducts({ productId }: { productId: string }) {
  const t = useTranslations("productDetail");
  const { data } = useQuery({
    queryKey: ["related-products", productId],
    queryFn: () => productApi.getRelated(productId).then((res) => res.data.data),
  });

  const products = Array.isArray(data) ? (data as ProductCardData[]) : [];
  if (products.length === 0) return null;

  return (
    <section className="mt-16 border-t border-line pt-12" aria-labelledby="related-products-heading">
      <p className="overline-text">Curated Pairing</p>
      <h2 id="related-products-heading" className="mt-2 mb-6 font-display text-3xl font-normal text-fg">
        {t("relatedTitle")}
      </h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

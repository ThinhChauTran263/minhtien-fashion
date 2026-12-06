import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { Reveal, RevealItem, StaggerGroup } from "@/components/motion/reveal";
import { ProductCard, type ProductCardData } from "@/components/product/product-card";

interface BentoCollectionProps {
  featured: ProductCardData[];
  newArrivals: ProductCardData[];
}

export async function BentoCollection({ featured, newArrivals }: BentoCollectionProps) {
  const t = await getTranslations("home");
  const locale = await getLocale();

  const merged: ProductCardData[] = [];
  const seen = new Set<string>();
  for (const item of [...featured, ...newArrivals]) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }

  const gallery = merged.slice(0, 8);
  if (gallery.length === 0) return null;

  return (
    <section
      aria-labelledby="bento-collection-heading"
      className="border-b border-line bg-canvas py-16 text-fg md:py-24"
    >
      <div className="container-page">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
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

          <Link href="/products" className="luxury-link min-h-[44px]">
            {t("viewAll")}
          </Link>
        </Reveal>

        <StaggerGroup className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {gallery.map((product) => (
            <RevealItem key={product.id}>
              <ProductCard product={product} />
            </RevealItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}

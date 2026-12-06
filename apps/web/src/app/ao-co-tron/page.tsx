import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { serverApi } from "@/lib/server-api";
import { PRODUCT_MEDIA_MAP, resolveProductImage } from "@/lib/catalog-media";
import { ProductCard, type ProductCardData } from "@/components/product/product-card";
import { ClipReveal, Reveal, RevealItem, StaggerGroup } from "@/components/motion/reveal";

export const revalidate = 60;

export const metadata = {
  title: "Áo cổ tròn - T-Shirt, Sweatshirt nam",
  description: "Áo cổ tròn nam: t-shirt cotton, sweatshirt nỉ. Form chuẩn, dễ phối đồ.",
};

const ROUNDNECK_FALLBACKS: ProductCardData[] = [
  {
    id: "fallback-co-tron-1",
    slug: "ao-thun-heavyweight-den",
    name: "Áo Thun Heavyweight Đen",
    thumbnail: PRODUCT_MEDIA_MAP["ao-thun-heavyweight-den"],
    basePrice: 299000,
    salePrice: 249000,
    isNew: true,
    category: { name: "T-Shirt" },
  },
  {
    id: "fallback-co-tron-2",
    slug: "ao-thun-graphic-saigon",
    name: "Áo Thun Graphic Saigon",
    thumbnail: PRODUCT_MEDIA_MAP["ao-thun-graphic-saigon"],
    basePrice: 329000,
    salePrice: null,
    category: { name: "T-Shirt" },
  },
  {
    id: "fallback-co-tron-3",
    slug: "sweatshirt-french-terry",
    name: "Sweatshirt French Terry",
    thumbnail: PRODUCT_MEDIA_MAP["sweatshirt-french-terry"],
    basePrice: 459000,
    salePrice: 399000,
    category: { name: "Sweatshirt" },
  },
  {
    id: "fallback-co-tron-4",
    slug: "hoodie-zip-oversize",
    name: "Hoodie Zip Oversize",
    thumbnail: PRODUCT_MEDIA_MAP["hoodie-zip-oversize"],
    basePrice: 579000,
    salePrice: null,
    category: { name: "Sweatshirt" },
  },
];

export default async function RoundNeckPage() {
  const t = await getTranslations("roundneckPage");
  const tl = await getTranslations("listing");
  const res = await serverApi.getProducts({ collarType: "CO_TRON", limit: 24 });
  const products: ProductCardData[] =
    res?.items && Array.isArray(res.items) && res.items.length > 0
      ? (res.items as ProductCardData[]).map((p) => ({
          ...p,
          thumbnail: resolveProductImage(p.thumbnail, p.slug),
        }))
      : ROUNDNECK_FALLBACKS;

  const featureImage = resolveProductImage(
    products[0]?.thumbnail,
    "ao-thun-heavyweight-den"
  );

  return (
    <div className="overflow-x-clip bg-canvas pb-20 text-fg">
      {/* Editorial Maison Header */}
      <section className="border-b border-line bg-elevated">
        <div className="container-page grid items-center gap-10 py-10 md:grid-cols-[1.15fr_0.85fr] md:py-16">
          <Reveal>
            <p className="overline-text">{tl("overline")} · CO_TRON</p>
            <h1 className="mt-3 font-display text-4xl font-normal leading-tight text-fg md:text-6xl">
              {t("title")}
            </h1>
            <p className="mt-4 max-w-xl text-body-md leading-relaxed text-fg-secondary">
              {t("desc")}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <span className="rounded-[2px] border border-bronze/40 bg-bronze/10 px-4 py-1.5 font-mono text-xs font-semibold tabular-nums text-bronze">
                {tl("count", { count: products.length })}
              </span>
              <Link href="/products?collarType=CO_TRON" className="luxury-link min-h-[44px]">
                <span>{tl("overline")}</span>
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <ClipReveal delay={0.08} className="max-md:hidden">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2px] border border-line bg-surface">
              <Image
                src={featureImage}
                alt={t("title")}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
          </ClipReveal>
        </div>
      </section>

      <div className="container-page py-10 md:py-14">
        <StaggerGroup className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <RevealItem key={product.id}>
              <ProductCard product={product} />
            </RevealItem>
          ))}
        </StaggerGroup>
      </div>
    </div>
  );
}

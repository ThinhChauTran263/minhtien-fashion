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
  title: "Áo có cổ - Polo, Sơ Mi nam",
  description: "Áo nam có cổ: polo, sơ mi, henley. Chất liệu cao cấp, thiết kế lịch lãm.",
};

const COLLARED_FALLBACKS: ProductCardData[] = [
  {
    id: "fallback-co-co-1",
    slug: "polo-premium-navy",
    name: "Polo Premium Navy",
    thumbnail: PRODUCT_MEDIA_MAP["polo-premium-navy"],
    basePrice: 389000,
    salePrice: 329000,
    isNew: true,
    category: { name: "Polo" },
  },
  {
    id: "fallback-co-co-2",
    slug: "polo-aircool-trang",
    name: "Polo AirCool Trắng",
    thumbnail: PRODUCT_MEDIA_MAP["polo-aircool-trang"],
    basePrice: 359000,
    salePrice: null,
    category: { name: "Polo" },
  },
  {
    id: "fallback-co-co-3",
    slug: "so-mi-oxford-xanh",
    name: "Sơ Mi Oxford Xanh",
    thumbnail: PRODUCT_MEDIA_MAP["so-mi-oxford-xanh"],
    basePrice: 499000,
    salePrice: 429000,
    category: { name: "Sơ Mi" },
  },
  {
    id: "fallback-co-co-4",
    slug: "so-mi-linen-be",
    name: "Sơ Mi Linen Be",
    thumbnail: PRODUCT_MEDIA_MAP["so-mi-linen-be"],
    basePrice: 529000,
    salePrice: null,
    category: { name: "Sơ Mi" },
  },
];

export default async function CollarShirtsPage() {
  const t = await getTranslations("collaredPage");
  const tl = await getTranslations("listing");
  const res = await serverApi.getProducts({ collarType: "CO_CO", limit: 24 });
  const products: ProductCardData[] =
    res?.items && Array.isArray(res.items) && res.items.length > 0
      ? (res.items as ProductCardData[]).map((p) => ({
          ...p,
          thumbnail: resolveProductImage(p.thumbnail, p.slug),
        }))
      : COLLARED_FALLBACKS;

  const featureImage = resolveProductImage(products[0]?.thumbnail, "polo-premium-navy");

  return (
    <div className="overflow-x-clip bg-canvas pb-20 text-fg">
      {/* Editorial Maison Header */}
      <section className="border-b border-line bg-elevated">
        <div className="container-page grid items-center gap-10 py-10 md:grid-cols-[1.15fr_0.85fr] md:py-16">
          <Reveal>
            <p className="overline-text">{tl("overline")} · CO_CO</p>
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
              <Link href="/products?collarType=CO_CO" className="luxury-link min-h-[44px]">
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

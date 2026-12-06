import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { serverApi } from "@/lib/server-api";
import { localizeProductName, localizeProductShortDesc } from "@/lib/catalog-i18n";
import { resolveProductImage } from "@/lib/catalog-media";
import { toNumber } from "@/lib/customer-utils";
import { ProductDetailClient } from "@/components/product/product-detail-client";
import { ReviewSection } from "@/components/product/review-section";
import { RecentlyViewed } from "@/components/product/recently-viewed";
import { TrackRecentlyViewed } from "@/components/product/track-recently-viewed";
import { RelatedProducts } from "@/components/product/related-products";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [product, locale] = await Promise.all([
    serverApi.getProductBySlug(slug),
    getLocale(),
  ]);
  if (!product) {
    return { title: locale === "en" ? "Product Not Found" : "Sản phẩm không tồn tại" };
  }

  const localizedName = localizeProductName(product.slug, product.name, locale);
  const localizedShort = localizeProductShortDesc(
    product.slug,
    product.shortDesc || product.description?.slice(0, 160),
    locale
  );
  const description = localizedShort || `${localizedName} - Minh Tiến Fashion`;
  const resolvedThumb = resolveProductImage(product.thumbnail, product.slug);

  return {
    title: localizedName,
    description,
    openGraph: {
      title: localizedName,
      description,
      type: "website",
      url: `${SITE_URL}/products/${product.slug}`,
      images: [
        {
          url: resolvedThumb,
          width: 896,
          height: 1200,
          alt: localizedName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: localizedName,
      description,
      images: [resolvedThumb],
    },
    alternates: {
      canonical: `${SITE_URL}/products/${product.slug}`,
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await serverApi.getProductBySlug(slug);
  if (!product) {
    notFound();
  }
  const t = await getTranslations("productDetail");
  const locale = await getLocale();
  const displayName = localizeProductName(product.slug, product.name, locale);

  const price = toNumber(product.salePrice ?? product.basePrice);
  const inStock = product.variants?.some((v: { stock: number }) => v.stock > 0);
  const resolvedThumb = resolveProductImage(product.thumbnail, product.slug);
  const resolvedImages = (product.images?.length ? product.images : [product.thumbnail]).map(
    (img: string) => resolveProductImage(img, product.slug)
  );

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: resolvedImages,
    sku: product.id,
    brand: { "@type": "Brand", name: "Minh Tiến Fashion" },
    offers: {
      "@type": "Offer",
      price,
      priceCurrency: "VND",
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/products/${product.slug}`,
    },
    ...(product.reviewCount > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: Number(product.rating).toFixed(1),
        reviewCount: product.reviewCount,
      },
    }),
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Trang chủ",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Sản phẩm",
        item: `${SITE_URL}/products`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `${SITE_URL}/products/${product.slug}`,
      },
    ],
  };

  return (
    <div className="bg-canvas pb-20 text-fg">
      <div className="container-page py-6 md:py-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex items-center gap-2 font-mono text-xs text-fg-muted"
        >
          <Link href="/" className="transition-colors hover:text-fg">
            {t("home")}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-fg-muted" aria-hidden="true" />
          <Link href="/products" className="transition-colors hover:text-fg">
            {t("products")}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-fg-muted" aria-hidden="true" />
          <span aria-current="page" className="line-clamp-1 text-fg">
            {displayName}
          </span>
        </nav>

        <ProductDetailClient product={product} />

        <TrackRecentlyViewed
          product={{
            id: product.id,
            slug: product.slug,
            name: product.name,
            thumbnail: resolvedThumb,
            basePrice: toNumber(product.basePrice),
            salePrice: product.salePrice ? toNumber(product.salePrice) : null,
          }}
        />

        <ReviewSection
          productId={product.id}
          productSlug={product.slug}
          rating={Number(product.rating ?? 0)}
          reviewCount={product.reviewCount ?? 0}
        />

        <RelatedProducts productId={product.id} />

        <RecentlyViewed excludeId={product.id} />

        {/* JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(productLd).replace(/</g, "\\u003c"),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c"),
          }}
        />
      </div>
    </div>
  );
}

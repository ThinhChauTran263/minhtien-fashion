import type { ProductCardData } from "@/components/product/product-card";
import { NoirHero } from "@/components/home/noir-hero";
import { AtelierGarmentRack } from "@/components/home/atelier-garment-rack";
import { NaiadeCinemaStage } from "@/components/home/naiade-cinema-stage";
import { SeleneLookbookReel } from "@/components/home/selene-lookbook-reel";
import { AtelierSplit } from "@/components/home/atelier-split";
import { FlashSaleSpotlight } from "@/components/home/flash-sale-spotlight";
import { BentoCollection } from "@/components/home/bento-collection";
import { SavoirFaireStage } from "@/components/home/savoir-faire-stage";
import { FabricMacroLab } from "@/components/home/fabric-macro-lab";
import { LookbookJournal } from "@/components/home/lookbook-journal";
import { PRODUCT_MEDIA_MAP } from "@/lib/catalog-media";
import { serverApi } from "@/lib/server-api";

export const revalidate = 60;

const API_URL =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000";

const FALLBACK_PRODUCTS: ProductCardData[] = [
  {
    id: "fallback-1",
    slug: "polo-premium-navy",
    name: "Polo Premium Navy",
    thumbnail: PRODUCT_MEDIA_MAP["polo-premium-navy"],
    basePrice: 389000,
    salePrice: 329000,
    isNew: true,
    material: "Cotton Pique 220 GSM",
    category: { name: "Polo" },
  },
  {
    id: "fallback-2",
    slug: "so-mi-oxford-xanh",
    name: "Sơ Mi Oxford Xanh",
    thumbnail: PRODUCT_MEDIA_MAP["so-mi-oxford-xanh"],
    basePrice: 499000,
    salePrice: 429000,
    material: "Combed Cotton Oxford 175 GSM",
    category: { name: "Sơ Mi" },
  },
  {
    id: "fallback-3",
    slug: "ao-thun-heavyweight-den",
    name: "Áo Thun Heavyweight Đen",
    thumbnail: PRODUCT_MEDIA_MAP["ao-thun-heavyweight-den"],
    basePrice: 299000,
    salePrice: 249000,
    isNew: true,
    material: "Compact Cotton 240 GSM",
    category: { name: "T-Shirt" },
  },
  {
    id: "fallback-4",
    slug: "ao-khoac-bomber-olive",
    name: "Áo Khoác Bomber Olive",
    thumbnail: PRODUCT_MEDIA_MAP["ao-khoac-bomber-olive"],
    basePrice: 799000,
    salePrice: 699000,
    category: { name: "Outerwear" },
  },
  {
    id: "fallback-5",
    slug: "sweatshirt-french-terry",
    name: "Sweatshirt French Terry",
    thumbnail: PRODUCT_MEDIA_MAP["sweatshirt-french-terry"],
    basePrice: 459000,
    salePrice: 399000,
    category: { name: "Sweatshirt" },
  },
  {
    id: "fallback-6",
    slug: "so-mi-linen-be",
    name: "Sơ Mi Linen Be",
    thumbnail: PRODUCT_MEDIA_MAP["so-mi-linen-be"],
    basePrice: 529000,
    salePrice: null,
    category: { name: "Sơ Mi" },
  },
  {
    id: "fallback-7",
    slug: "quan-wide-leg-den",
    name: "Quần Wide-leg Đen",
    thumbnail: PRODUCT_MEDIA_MAP["quan-wide-leg-den"],
    basePrice: 549000,
    salePrice: 489000,
    category: { name: "Quần" },
  },
];

async function getRecentPosts() {
  try {
    const res = await fetch(`${API_URL}/api/blog/posts?limit=3`, {
      next: { revalidate: 120 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data?.items ?? [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [featured, newArrivals, catalogRes, posts, showcase] = await Promise.all([
    serverApi.getFeaturedProducts(),
    serverApi.getNewArrivals(),
    serverApi.getProducts({ limit: 16 }),
    getRecentPosts(),
    serverApi.getShowcase(),
  ]);

  const featuredList: ProductCardData[] =
    featured && Array.isArray(featured) && featured.length > 0
      ? (featured as ProductCardData[])
      : FALLBACK_PRODUCTS;

  const newList: ProductCardData[] =
    newArrivals && Array.isArray(newArrivals)
      ? (newArrivals as ProductCardData[])
      : [];

  const catalogList: ProductCardData[] = Array.isArray(catalogRes?.items)
    ? (catalogRes.items as ProductCardData[])
    : [];

  const reelProducts = [...featuredList, ...newList, ...catalogList].reduce<ProductCardData[]>(
    (acc, item) => {
      if (!acc.some((p) => p.id === item.id)) acc.push(item);
      return acc;
    },
    []
  );

  const rackSlots = Array.isArray(showcase?.rackSlots) ? showcase.rackSlots : undefined;
  const runwayLooks = Array.isArray(showcase?.runwayLooks) ? showcase.runwayLooks : undefined;
  const fabrics = Array.isArray(showcase?.fabrics) ? showcase.fabrics : undefined;
  const heroBanners = Array.isArray(showcase?.heroBanners) ? showcase.heroBanners : undefined;

  return (
    <div className="bg-canvas text-fg">
      <NoirHero heroBanners={heroBanners} />
      <AtelierGarmentRack
        products={reelProducts.length > 0 ? reelProducts : FALLBACK_PRODUCTS}
        rackSlots={rackSlots}
      />
      <NaiadeCinemaStage
        products={reelProducts.length > 0 ? reelProducts : featuredList}
        runwayLooks={runwayLooks}
      />
      <SeleneLookbookReel products={reelProducts.length > 0 ? reelProducts : FALLBACK_PRODUCTS} />
      <AtelierSplit />
      <FlashSaleSpotlight />
      <BentoCollection featured={featuredList} newArrivals={newList} catalog={catalogList} />
      <SavoirFaireStage />
      <FabricMacroLab fabrics={fabrics} />
      <LookbookJournal posts={posts} />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { localizeBlogEntry, localizeCategoryName } from "@/lib/catalog-i18n";
import { LOOKBOOK_MEDIA, resolveProductImage } from "@/lib/catalog-media";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal, ClipReveal } from "@/components/motion/reveal";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("blog");
  return {
    title: t("title"),
    description: t("subtitle"),
  };
}

const API_URL =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000";

async function getPosts(category?: string) {
  try {
    const qs = new URLSearchParams({ limit: "12" });
    if (category) qs.set("category", category);
    const res = await fetch(`${API_URL}/api/blog/posts?${qs.toString()}`, {
      next: { revalidate: 120 },
    });
    if (!res.ok) return { items: [] };
    const json = await res.json();
    return json.data ?? { items: [] };
  } catch {
    return { items: [] };
  }
}

async function getCategories() {
  try {
    const res = await fetch(`${API_URL}/api/blog/categories`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json.data) ? json.data : [];
  } catch {
    return [];
  }
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const t = await getTranslations("blog");
  const locale = await getLocale();
  const isEn = locale === "en";

  const [data, categories] = await Promise.all([
    getPosts(category),
    getCategories(),
  ]);
  const posts: any[] = data?.items ?? [];

  return (
    <div className="container-page py-10 md:py-14">
      <PageHeader
        overline="MAISON JOURNAL · LOOKBOOK"
        title={t("title")}
        description={t("subtitle")}
      />

      {/* Category Filter Pills */}
      {categories.length > 0 && (
        <nav
          aria-label={isEn ? "Blog categories" : "Danh mục bài viết"}
          className="mt-7 flex flex-wrap gap-2"
        >
          <Link
            href="/blog"
            className={
              !category
                ? "inline-flex min-h-[44px] items-center rounded-[2px] border border-cta bg-cta px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-cta-fg"
                : "inline-flex min-h-[44px] items-center rounded-[2px] border border-line bg-surface px-5 py-2 text-xs uppercase tracking-[0.16em] text-fg-secondary transition-colors hover:border-line-strong hover:text-fg"
            }
          >
            {isEn ? "All" : "Tất cả"}
          </Link>
          {categories.map((cat: any) => {
            const active = category === cat.slug;
            return (
              <Link
                key={cat.id}
                href={`/blog?category=${encodeURIComponent(cat.slug)}`}
                className={
                  active
                    ? "inline-flex min-h-[44px] items-center rounded-[2px] border border-cta bg-cta px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-cta-fg"
                    : "inline-flex min-h-[44px] items-center rounded-[2px] border border-line bg-surface px-5 py-2 text-xs uppercase tracking-[0.16em] text-fg-secondary transition-colors hover:border-line-strong hover:text-fg"
                }
              >
                {localizeCategoryName(cat.name, locale)}
              </Link>
            );
          })}
        </nav>
      )}

      {posts.length === 0 ? (
        <section className="mt-10 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-line bg-surface px-5 py-3.5 text-sm text-fg-secondary">
            <span>
              {isEn
                ? "Curated Maison Lookbook spreads while new editorial stories are in press."
                : "Khám phá ấn phẩm Lookbook tuyển chọn từ Minh Tiến Maison."}
            </span>
            <Link href="/san-pham" className="luxury-link text-bronze">
              {isEn ? "Shop collection" : "Xem bộ sưu tập"}
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {LOOKBOOK_MEDIA.map((look, i) => (
              <Reveal key={look.id} delay={i * 0.06}>
                <Link
                  href={look.href}
                  className="card card-hover group flex h-full flex-col overflow-hidden"
                >
                  <ClipReveal>
                    <div className="relative aspect-[16/10] overflow-hidden bg-elevated">
                      <Image
                        src={look.image}
                        alt={look.title}
                        fill
                        className="object-cover transition-transform duration-500 ease-editorial [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                        sizes="(min-width:1024px) 33vw, 100vw"
                      />
                      <span className="absolute left-3 top-3 rounded-[2px] border border-line bg-surface/90 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-fg backdrop-blur-md">
                        {look.tag}
                      </span>
                    </div>
                  </ClipReveal>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-display text-2xl font-medium text-fg transition-colors group-hover:text-bronze">
                      {look.title}
                    </h2>
                    <p className="mt-2 text-sm text-fg-secondary">{look.subtitle}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-4 font-mono text-xs uppercase tracking-[0.18em] text-bronze">
                      {isEn ? "Explore look" : "Khám phá"}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post: any, idx: number) => {
            const imgSrc = resolveProductImage(post.thumbnail, post.slug);
            const localizedPost = localizeBlogEntry(
              post.slug,
              {
                title: post.title,
                excerpt: post.excerpt ?? "",
                tag: post.category?.name ?? "",
              },
              locale
            );
            return (
              <Reveal key={post.id} delay={(idx % 3) * 0.05}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="card card-hover group flex h-full flex-col overflow-hidden"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-elevated">
                    <Image
                      src={imgSrc}
                      alt={localizedPost.title}
                      fill
                      className="object-cover transition-transform duration-500 ease-editorial [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                      sizes="(min-width:1024px) 33vw, 100vw"
                    />
                    {localizedPost.tag && (
                      <span className="absolute left-3 top-3 rounded-[2px] border border-line bg-surface/90 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-fg backdrop-blur-md">
                        {localizedPost.tag}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="line-clamp-2 font-display text-2xl font-medium leading-snug text-fg transition-colors group-hover:text-bronze">
                      {localizedPost.title}
                    </h2>
                    {localizedPost.excerpt && (
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-fg-secondary">
                        {localizedPost.excerpt}
                      </p>
                    )}

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-4 font-mono text-xs text-fg-muted">
                      <span className="truncate text-fg-secondary">
                        {post.author?.name || "Minh Tiến Editorial"}
                      </span>
                      {post.readingTime && (
                        <span className="inline-flex shrink-0 items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
                          {t("readMins", { minutes: post.readingTime })}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
}

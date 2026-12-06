import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { localizeBlogEntry } from "@/lib/catalog-i18n";
import { LOOKBOOK_MEDIA, resolveProductImage } from "@/lib/catalog-media";
import { ClipReveal, Reveal } from "@/components/motion/reveal";
import { RecentlyViewed } from "@/components/product/recently-viewed";

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  thumbnail?: string;
  category?: { name: string };
  author?: { name: string };
  readingTime?: number;
}

const FALLBACK_LOOKBOOK_VI: Record<string, { title: string; subtitle: string; tag: string }> = {
  "lookbook-1": {
    title: "Phối Lớp Tối Giản Đương Đại",
    subtitle: "Phom dáng sắc nét kết hợp sắc màu trung tính thanh lịch mỗi ngày",
    tag: "Bộ Sưu Tập 01",
  },
  "lookbook-2": {
    title: "Kỹ Nghệ May Đo Kiến Trúc",
    subtitle: "Cổ áo đứng chuẩn, khuy sừng tinh xảo và đường may gia cố sắc nét",
    tag: "Nghệ Nhân",
  },
  "lookbook-3": {
    title: "Dáng Hình Ánh Chiều",
    subtitle: "Tỷ lệ tinh gọn cho buổi tối từ công sở đến không gian tiệc nhẹ",
    tag: "Biên Tập",
  },
};

export async function LookbookJournal({ posts }: { posts: BlogPost[] }) {
  const t = await getTranslations("home");
  const locale = await getLocale();

  const entries =
    posts.length > 0
      ? posts.slice(0, 3).map((post, idx) => {
          const fallbackMedia = LOOKBOOK_MEDIA[idx % LOOKBOOK_MEDIA.length];
          const localized = localizeBlogEntry(
            post.slug,
            {
              title: post.title,
              excerpt: post.excerpt ?? fallbackMedia.subtitle,
              tag: post.category?.name ?? fallbackMedia.tag,
            },
            locale
          );
          return {
            id: post.id,
            href: `/blog/${post.slug}`,
            title: localized.title,
            subtitle: localized.excerpt,
            tag: localized.tag,
            image: post.thumbnail
              ? resolveProductImage(post.thumbnail, post.slug)
              : fallbackMedia.image,
            meta: `${t("lookbook.byEditorial")}${
              post.readingTime
                ? ` · ${post.readingTime} ${locale === "en" ? "min" : "phút"}`
                : ""
            }`,
          };
        })
      : LOOKBOOK_MEDIA.map((item) => {
          const vi = FALLBACK_LOOKBOOK_VI[item.id];
          return {
            id: item.id,
            href: item.href,
            title: locale === "en" ? item.title : vi?.title ?? item.title,
            subtitle: locale === "en" ? item.subtitle : vi?.subtitle ?? item.subtitle,
            tag: locale === "en" ? item.tag : vi?.tag ?? item.tag,
            image: item.image,
            meta: t("lookbook.byEditorial"),
          };
        });

  return (
    <section
      aria-labelledby="lookbook-journal-heading"
      className="bg-canvas py-16 text-fg md:py-24"
    >
      <div className="container-page">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="overline-text">{t("lookbook.overline")}</p>
            <h2
              id="lookbook-journal-heading"
              className="mt-2 font-display text-3xl font-normal text-fg md:text-5xl"
            >
              {t("lookbook.title")}
            </h2>
          </div>
          <Link href="/blog" className="luxury-link min-h-[44px]">
            {t("viewAll")}
          </Link>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry, idx) => (
            <ClipReveal key={entry.id} delay={idx * 0.08}>
              <Link
                href={entry.href}
                className="group flex h-full flex-col overflow-hidden rounded-[2px] border border-line bg-surface transition-[border-color] duration-300 [@media(hover:hover)_and_(pointer:fine)]:hover:border-line-strong"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-elevated">
                  <Image
                    src={entry.image}
                    alt={entry.title}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-editorial [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-3.5 top-3.5 rounded-[2px] border border-line bg-surface/90 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-fg backdrop-blur-md">
                    {entry.tag}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="line-clamp-2 font-display text-xl font-medium leading-snug text-fg transition-colors group-hover:text-bronze">
                      {entry.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-fg-secondary">
                      {entry.subtitle}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-fg-muted">
                      {entry.meta}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-bronze transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Link>
            </ClipReveal>
          ))}
        </div>

        <RecentlyViewed title={t("recentlyViewed")} />
      </div>
    </section>
  );
}

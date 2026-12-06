import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Calendar, Clock, Eye, User } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { resolveProductImage } from "@/lib/catalog-media";
import { formatDate } from "@/lib/customer-utils";
import { ReadingProgressBar } from "./reading-progress";

export const dynamic = "force-dynamic";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface BlogPostDetail {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  content: string;
  thumbnail?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  readingTime?: number | null;
  viewCount?: number | null;
  publishedAt?: string | null;
  createdAt?: string | null;
  tags?: string[];
  author?: { name?: string | null; avatar?: string | null } | null;
  category?: { slug: string; name: string } | null;
}

interface RelatedPost {
  id: string;
  slug: string;
  title: string;
  thumbnail?: string | null;
  excerpt?: string | null;
}

async function fetchBlogPost(
  slug: string
): Promise<{ post: BlogPostDetail; related: RelatedPost[] } | null> {
  try {
    const res = await fetch(
      `${API_URL}/api/blog/posts/${encodeURIComponent(slug)}`,
      { next: { revalidate: 120 } }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const data = json?.data;
    if (!data?.post) return null;
    return {
      post: data.post,
      related: Array.isArray(data.related) ? data.related : [],
    };
  } catch {
    return null;
  }
}

/**
 * Strict URL sanitizer for ReactMarkdown: blocks `javascript:`, `data:`,
 * `vbscript:`, `file:`, and protocol-relative `//` URLs.
 */
function safeMarkdownUrl(uri: string): string {
  const trimmed = (uri ?? "").trim();
  if (!trimmed) return "#";

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:") ||
    lower.startsWith("file:") ||
    trimmed.startsWith("//")
  ) {
    return "#";
  }

  if (trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "http:" ||
      parsed.protocol === "https:" ||
      parsed.protocol === "mailto:"
    ) {
      return parsed.toString();
    }
  } catch {
    return "#";
  }

  return "#";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchBlogPost(slug);
  if (!result) {
    return { title: "Bài viết không tồn tại" };
  }
  const { post } = result;
  return {
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt || undefined,
    openGraph: {
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt || undefined,
      images: [resolveProductImage(post.thumbnail, post.slug)],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await fetchBlogPost(slug);

  if (!result) {
    notFound();
  }

  const { post, related } = result;
  const t = await getTranslations("blog");
  const locale = (await getLocale()) === "en" ? "en" : "vi";
  const isEn = locale === "en";
  const coverImage = resolveProductImage(post.thumbnail, post.slug);
  const displayDate = post.publishedAt || post.createdAt;

  return (
    <article className="pb-16">
      <ReadingProgressBar />

      <div className="container-page pt-8 md:pt-12">
        <div className="mx-auto max-w-3xl">
          <Link href="/blog" className="luxury-link min-h-[44px] gap-2">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {isEn ? "Back to Editorial Journal" : "Quay lại Tạp chí"}
          </Link>

          <header className="mt-6 border-b border-line pb-8">
            <div className="flex flex-wrap items-center gap-3">
              {post.category && (
                <Link
                  href={`/blog?category=${encodeURIComponent(post.category.slug)}`}
                  className="rounded-[2px] border border-bronze/40 bg-bronze/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-bronze"
                >
                  {post.category.name}
                </Link>
              )}
              {post.readingTime && (
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-fg-muted">
                  <Clock className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
                  {t("readMins", { minutes: post.readingTime })}
                </span>
              )}
            </div>

            <h1 className="mt-4 font-display text-3xl font-medium leading-tight text-fg md:text-5xl">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="mt-4 text-body-lg leading-relaxed text-fg-secondary">
                {post.excerpt}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-5 font-mono text-xs text-fg-muted">
              <span className="inline-flex items-center gap-2 text-fg-secondary">
                <User className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
                {post.author?.name || "Minh Tiến Editorial"}
              </span>
              {displayDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
                  {formatDate(displayDate, locale)}
                </span>
              )}
              {typeof post.viewCount === "number" && (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Eye className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
                  {post.viewCount.toLocaleString("vi-VN")}
                </span>
              )}
            </div>
          </header>

          {/* Cover Image */}
          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-[2px] border border-line bg-elevated">
            <Image
              src={coverImage}
              alt={post.title}
              fill
              priority
              className="object-cover"
              sizes="(min-width: 768px) 768px, 100vw"
            />
          </div>

          {/* XSS-safe Markdown Body (NO rehype-raw) */}
          <div className="mt-10 space-y-5 text-body-md leading-8 text-fg-secondary">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              urlTransform={safeMarkdownUrl}
              components={{
                h1: ({ children }) => (
                  <h2 className="mt-10 font-display text-3xl font-medium text-fg">
                    {children}
                  </h2>
                ),
                h2: ({ children }) => (
                  <h2 className="mt-9 font-display text-2xl font-medium text-fg">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="mt-7 font-display text-xl font-medium text-bronze">
                    {children}
                  </h3>
                ),
                p: ({ children }) => (
                  <p className="leading-8 text-fg-secondary">{children}</p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc space-y-2 pl-6 text-fg-secondary">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal space-y-2 pl-6 text-fg-secondary">
                    {children}
                  </ol>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="my-6 rounded-r-[2px] border-l-2 border-bronze bg-surface px-5 py-4 font-display text-lg italic text-fg">
                    {children}
                  </blockquote>
                ),
                a: ({ href, children }) => {
                  const safeHref = safeMarkdownUrl(href ?? "");
                  const isExternal = safeHref.startsWith("http");
                  return (
                    <a
                      href={safeHref}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="text-bronze underline underline-offset-4 hover:text-fg"
                    >
                      {children}
                    </a>
                  );
                },
                code: ({ children }) => (
                  <code className="rounded-[2px] border border-line bg-elevated px-1.5 py-0.5 font-mono text-xs text-fg">
                    {children}
                  </code>
                ),
                pre: ({ children }) => (
                  <pre className="overflow-x-auto rounded-[2px] border border-line bg-elevated p-4 font-mono text-xs text-fg">
                    {children}
                  </pre>
                ),
                table: ({ children }) => (
                  <div className="my-6 overflow-x-auto rounded-[2px] border border-line bg-surface">
                    <table className="w-full text-left text-sm">{children}</table>
                  </div>
                ),
                th: ({ children }) => (
                  <th className="border-b border-line bg-elevated px-4 py-3 font-semibold text-fg">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="border-t border-line px-4 py-3 text-fg-secondary">
                    {children}
                  </td>
                ),
                img: ({ src, alt }) => {
                  const rawSrc = typeof src === "string" ? src : "";
                  const safeSrc = safeMarkdownUrl(rawSrc);
                  const resolved = resolveProductImage(
                    safeSrc === "#" ? null : safeSrc,
                    post.slug
                  );
                  return (
                    <span className="my-6 block overflow-hidden rounded-[2px] border border-line bg-elevated">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolved}
                        alt={alt || post.title}
                        className="h-auto w-full object-cover"
                        loading="lazy"
                      />
                    </span>
                  );
                },
              }}
            >
              {post.content}
            </ReactMarkdown>
          </div>

          {/* Tags */}
          {Array.isArray(post.tags) && post.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-line pt-6">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog?tag=${encodeURIComponent(tag)}`}
                  className="rounded-[2px] border border-line bg-surface px-3 py-1 font-mono text-xs text-fg-secondary transition-colors hover:border-line-strong hover:text-fg"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Related Articles */}
        {related.length > 0 && (
          <section className="mx-auto mt-16 max-w-5xl border-t border-line pt-12">
            <p className="overline-text">
              {isEn ? "CONTINUE READING" : "BÀI VIẾT LIÊN QUAN"}
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium text-fg">
              {isEn ? "Related Stories" : "Cùng chuyên mục"}
            </h2>
            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/blog/${item.slug}`}
                  className="card card-hover group flex flex-col overflow-hidden"
                >
                  <div className="relative aspect-[16/10] bg-elevated">
                    <Image
                      src={resolveProductImage(item.thumbnail, item.slug)}
                      alt={item.title}
                      fill
                      className="object-cover transition-transform duration-500 ease-editorial [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                      sizes="(min-width: 1024px) 33vw, 50vw"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="line-clamp-2 font-display text-xl font-medium text-fg transition-colors group-hover:text-bronze">
                      {item.title}
                    </h3>
                    {item.excerpt && (
                      <p className="mt-1.5 line-clamp-2 text-xs text-fg-secondary">
                        {item.excerpt}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}

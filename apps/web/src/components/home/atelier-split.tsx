"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "next-intl";
import { LOOKBOOK_MEDIA, MEDIA_DAYLIGHT, PRODUCT_MEDIA_MAP } from "@/lib/catalog-media";
import { useTheme } from "@/components/theme-provider";
import { ClipReveal } from "@/components/motion/reveal";

export function AtelierSplit() {
  const locale = useLocale();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && theme === "dark";

  const panels = [
    {
      index: "01",
      eyebrow:
        locale === "en" ? "TAILORED POLO & OXFORD" : "POLO & SƠ MI OXFORD",
      title: locale === "en" ? "Collared Atelier" : "Áo Có Cổ",
      subtitle:
        locale === "en"
          ? "Honeycomb cotton pique & long-staple Oxford with architectural collar construction."
          : "Cotton Piqué tổ ong & Oxford dệt mịn, giữ cổ áo đứng sắc nét từ công sở đến tiệc tối.",
      image: isDark ? LOOKBOOK_MEDIA[1].image : MEDIA_DAYLIGHT.collared,
      href: "/ao-co-co",
    },
    {
      index: "02",
      eyebrow:
        locale === "en"
          ? "HEAVYWEIGHT & FRENCH TERRY"
          : "COTTON DÀY & NỈ CHÂN CUA",
      title: locale === "en" ? "Round-Neck Essentials" : "Áo Cổ Tròn",
      subtitle:
        locale === "en"
          ? "240 GSM double-mercerized compact cotton & sculpted French Terry drape."
          : "Cotton Compact 240 GSM nặng tay không xù lông & French Terry chuẩn phom kiến trúc.",
      image: isDark
        ? PRODUCT_MEDIA_MAP["ao-thun-heavyweight-den"]
        : MEDIA_DAYLIGHT.crewneck,
      href: "/ao-co-tron",
    },
  ];

  return (
    <section
      aria-label={locale === "en" ? "Atelier Silhouettes" : "Phom dáng Atelier"}
      className="border-b border-line bg-canvas text-fg"
    >
      <div className="grid grid-cols-1 md:grid-cols-2">
        {panels.map((panel, idx) => (
          <ClipReveal
            key={panel.index}
            delay={idx * 0.08}
            className={idx === 0 ? "border-b border-line md:border-b-0 md:border-r" : undefined}
          >
            <Link
              href={panel.href}
              className="group relative flex flex-col justify-between overflow-hidden rounded-[2px] bg-surface"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-elevated">
                <Image
                  src={panel.image}
                  alt={panel.title}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-editorial [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-canvas/90 via-canvas/35 to-transparent"
                />
              </div>

              <div className="flex items-end justify-between gap-4 border-t border-line bg-canvas px-6 py-6 md:px-10 md:py-8">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
                    {panel.index} · {panel.eyebrow}
                  </p>
                  <h3 className="mt-1.5 font-display text-3xl font-normal text-fg md:text-4xl">
                    {panel.title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-fg-secondary">
                    {panel.subtitle}
                  </p>
                </div>

                <span className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] border border-line-strong text-fg transition-colors [@media(hover:hover)_and_(pointer:fine)]:group-hover:border-cta [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-cta [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-cta-fg">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </ClipReveal>
        ))}
      </div>
    </section>
  );
}

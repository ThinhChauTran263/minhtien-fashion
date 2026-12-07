"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Film } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";
import { useCampaign } from "@/components/campaign-provider";
import {
  COUTURE_FILM_SCENES,
  FashionFilmLightbox,
  SCENE_DURATION_MS,
} from "./fashion-film-lightbox";

const FILM_GRAIN_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

interface HeroBannerOverride {
  id: string;
  title: string;
  image: string;
  imageMobile?: string | null;
  link?: string | null;
}

interface NoirHeroProps {
  campaignVideoSrc?: string;
  heroBanners?: HeroBannerOverride[];
}

const SCENE_LABELS_VI: Record<string, string> = {
  "la-maison": "NHÀ MỐT",
  silhouette: "PHOM DÁNG",
  "savoir-faire": "KỸ NGHỆ",
  soiree: "DẠ TIỆC",
};

export function NoirHero({
  campaignVideoSrc = process.env.NEXT_PUBLIC_CAMPAIGN_VIDEO_URL,
  heroBanners = [],
}: NoirHeroProps) {
  const t = useTranslations("home");
  const locale = useLocale();
  const { theme } = useTheme();
  const campaign = useCampaign();
  const reducedMotion = useReducedMotion();

  const [mounted, setMounted] = useState(false);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 6.5s Couture Director's Cut auto-advance
  useEffect(() => {
    if (reducedMotion || campaignVideoSrc || lightboxOpen) return;
    const id = window.setInterval(() => {
      setActiveSceneIdx((prev) => (prev + 1) % COUTURE_FILM_SCENES.length);
    }, SCENE_DURATION_MS);
    return () => window.clearInterval(id);
  }, [reducedMotion, campaignVideoSrc, lightboxOpen]);

  const isDark = mounted && theme === "dark";
  const activeBanner = heroBanners[0];
  // Default seeded DB banner `/media/hero-desktop.png` is the dark-mode studio portrait;
  // in Light Mode, preserve the warm sunlit editorial portrait unless Admin sets a custom banner/campaign image.
  const customBannerDesktop =
    activeBanner?.image && activeBanner.image !== "/media/hero-desktop.png"
      ? activeBanner.image
      : null;
  const heroOverrideDesktop = campaign.heroImageDesktop || customBannerDesktop || null;
  const heroOverrideMobile =
    campaign.heroImageMobile ||
    (customBannerDesktop ? activeBanner?.imageMobile || customBannerDesktop : null) ||
    heroOverrideDesktop;
  const activeScene =
    COUTURE_FILM_SCENES[activeSceneIdx] ?? COUTURE_FILM_SCENES[0];
  const totalScenes = COUTURE_FILM_SCENES.length;

  return (
    <section
      aria-label={t("heroOverline")}
      className="relative flex min-h-[100svh] items-end justify-center overflow-x-clip bg-canvas text-fg"
    >
      {/* Full-bleed Campaign Film / Director's Cut Reel Layer */}
      <div data-glisse-backdrop="" className="absolute inset-0 z-0 overflow-hidden">
        {campaignVideoSrc ? (
          <video
            src={campaignVideoSrc}
            poster={
              isDark
                ? COUTURE_FILM_SCENES[0].darkDesktop
                : COUTURE_FILM_SCENES[0].lightDesktop
            }
            autoPlay={!reducedMotion}
            muted
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          COUTURE_FILM_SCENES.map((scene, idx) => {
            const isActive = idx === activeSceneIdx;
            const desktopSrc =
              idx === 0 && heroOverrideDesktop
                ? heroOverrideDesktop
                : isDark
                  ? scene.darkDesktop
                  : scene.lightDesktop;
            const mobileSrc =
              idx === 0 && heroOverrideMobile
                ? heroOverrideMobile
                : isDark
                  ? (scene.darkMobile ?? scene.darkDesktop)
                  : (scene.lightMobile ?? scene.lightDesktop);
            const hasDistinctMobile = Boolean(
              (idx === 0 && heroOverrideMobile) || scene.lightMobile || scene.darkMobile
            );

            return (
              <div
                key={scene.id}
                aria-hidden={!isActive}
                className="absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-editorial"
                style={{ opacity: isActive ? 1 : 0 }}
              >
                <div
                  className="relative h-full w-full will-change-transform"
                  style={{
                    transform:
                      !mounted || reducedMotion || lightboxOpen || !isActive
                        ? scene.kenBurnsFrom
                        : scene.kenBurnsTo,
                    transition:
                      !mounted || reducedMotion || lightboxOpen
                        ? "none"
                        : `transform ${SCENE_DURATION_MS}ms linear`,
                  }}
                >
                  {hasDistinctMobile ? (
                    <>
                      <Image
                        src={desktopSrc}
                        alt={idx === 0 ? t("heroTitle") : scene.title}
                        fill
                        priority={idx === 0}
                        sizes="100vw"
                        className="hidden object-cover object-[70%_20%] lg:block"
                      />
                      <Image
                        src={mobileSrc}
                        alt={idx === 0 ? t("heroTitle") : scene.title}
                        fill
                        priority={idx === 0}
                        sizes="100vw"
                        className="block object-cover object-top lg:hidden"
                      />
                    </>
                  ) : (
                    <Image
                      src={desktopSrc}
                      alt={scene.title}
                      fill
                      sizes="100vw"
                      className="object-cover object-center"
                    />
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Static Micro Film-Grain Texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{ backgroundImage: FILM_GRAIN_SVG }}
        />

        {/* Refined Lower-Third Readability Scrim (stronger on <md over portrait) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[80%] bg-gradient-to-t from-canvas via-canvas/88 to-transparent md:h-[62%] md:via-canvas/60"
        />
      </div>

      {/* Centered Lower-Third Dior / YSL Typography + Cinema HUD (pb-[76px] clears mobile BottomNav) */}
      <div className="container-page relative z-10 flex w-full flex-col items-center pb-[76px] pt-28 text-center md:pb-12 md:pt-36">
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-fg-secondary sm:text-[11px] sm:tracking-[0.26em]">
          {locale === "en"
            ? campaign.heroOverlineEn || "MAISON MINH TIEN · CAMPAIGN FILM 2026"
            : campaign.heroOverlineVi || "MINH TIẾN · PHIM CHIẾN DỊCH 2026"}
        </p>

        <h1 className="mt-2.5 max-w-4xl font-display text-[2.15rem] font-normal leading-[0.98] tracking-[-0.025em] text-fg sm:mt-4 sm:text-6xl lg:text-[5rem]">
          {locale === "en" ? (
            <>
              Tailored <em className="italic text-bronze">modern</em> menswear.
            </>
          ) : (
            <>
              Nghệ thuật <em className="italic text-bronze">tối giản</em> nam giới.
            </>
          )}
        </h1>

        <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-fg-secondary sm:mt-4 sm:text-base">
          {t("heroText")}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-6 sm:mt-7">
          <Link
            href="/products"
            className="btn-primary min-h-[48px] gap-2.5 px-8 text-xs tracking-[0.2em]"
          >
            <span>
              {locale === "en" ? "Explore Collection" : "Khám Phá Bộ Sưu Tập"}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <Link href="/ao-co-co" className="luxury-link min-h-[44px]">
            {t("collared")}
          </Link>
        </div>

        {/* Restrained Bottom Cinema HUD */}
        <div className="mt-5 flex w-full flex-row items-center justify-between gap-3 border-t border-line pt-3 text-left sm:mt-8 sm:pt-4">
          {/* Bottom-left: 01 / 04 readout + chapter title + 4 hairline progress bars */}
          <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-5">
            <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums sm:gap-3 sm:text-xs">
              <span className="font-semibold text-fg">
                {activeScene.code} / {String(totalScenes).padStart(2, "0")}
              </span>
              <span className="text-bronze">·</span>
              <span className="truncate uppercase tracking-[0.16em] text-fg-secondary sm:tracking-[0.2em]">
                {locale === "en"
                  ? activeScene.title
                  : SCENE_LABELS_VI[activeScene.id] ?? activeScene.title}
              </span>
            </div>

            <div
              role="tablist"
              aria-label={locale === "en" ? "Film chapters" : "Chương phim"}
              className="flex items-center gap-1.5 sm:gap-2"
            >
              {COUTURE_FILM_SCENES.map((scene, idx) => {
                const isActive = idx === activeSceneIdx;
                const isDone = idx < activeSceneIdx;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${scene.code} · ${scene.title}`}
                    onClick={() => setActiveSceneIdx(idx)}
                    className="group flex min-h-[32px] w-7 items-center sm:min-h-[44px] sm:w-14"
                  >
                    <span className="relative block h-[2px] w-full overflow-hidden bg-line">
                      <motion.span
                        key={isActive ? `active-${activeSceneIdx}-${lightboxOpen}` : `idle-${idx}`}
                        initial={{ scaleX: isDone ? 1 : isActive ? 0 : 0 }}
                        animate={{
                          scaleX: isActive
                            ? reducedMotion || lightboxOpen
                              ? 0.45
                              : 1
                            : isDone
                              ? 1
                              : 0,
                        }}
                        transition={{
                          duration:
                            isActive && !reducedMotion && !lightboxOpen
                              ? SCENE_DURATION_MS / 1000
                              : 0.22,
                          ease: "linear",
                        }}
                        className={cn(
                          "block h-full w-full origin-left",
                          isActive
                            ? "bg-bronze"
                            : isDone
                              ? "bg-fg"
                              : "bg-transparent"
                        )}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom-right: Full Film Theater Lightbox */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              data-testid="hero-full-film-btn"
              onClick={() => setLightboxOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-[2px] border border-cta bg-cta px-3 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-cta-fg transition-opacity hover:opacity-90 sm:min-h-[44px] sm:gap-2 sm:px-4 sm:text-[11px] sm:tracking-[0.16em]"
            >
              <Film className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === "en" ? "Watch Full Film" : "Xem Trọn Phim"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2.39:1 Anamorphic Widescreen Cinema Lightbox */}
      <FashionFilmLightbox
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        initialSceneIndex={activeSceneIdx}
        campaignVideoSrc={campaignVideoSrc}
      />
    </section>
  );
}

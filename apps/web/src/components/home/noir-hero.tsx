"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Film, Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";
import { useCampaign, type CampaignThemeKey } from "@/components/campaign-provider";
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

/** Built-in high-fashion bespoke editorial backdrops per festival & season */
const CAMPAIGN_HERO_MEDIA: Partial<
  Record<
    CampaignThemeKey,
    {
      src: string;
      darkBackdrop: boolean;
      accentHex: string;
      scrim: string;
      badgeIcon: string;
      headlineVi: { pre: string; accent: string; post: string };
      headlineEn: { pre: string; accent: string; post: string };
      subVi: string;
      subEn: string;
    }
  >
> = {
  christmas: {
    src: "/media/campaigns/hero-christmas.webp",
    darkBackdrop: true,
    accentHex: "#F4D78B",
    scrim: "linear-gradient(to top, rgba(7,22,16,0.88) 0%, rgba(7,22,16,0.56) 28%, rgba(7,22,16,0.22) 52%, rgba(7,22,16,0) 76%)",
    badgeIcon: "❄",
    headlineVi: { pre: "Giáng Sinh", accent: "diệu kỳ", post: "tại Nhà Mốt." },
    headlineEn: { pre: "An Enchanted", accent: "Noël", post: "Atelier." },
    subVi: "Đêm đông ấm áp ánh đèn vàng, áo khoác len may đo, hộp quà thêu chữ ký và đặc quyền mùa lễ hội.",
    subEn: "Snow-lit Parisian warmth, tailored winter wool coats, signature embroidered gift boxes, and festive privileges.",
  },
  tet: {
    src: "/media/campaigns/hero-tet.webp",
    darkBackdrop: true,
    accentHex: "#FFD966",
    scrim: "linear-gradient(to top, rgba(64,10,10,0.88) 0%, rgba(64,10,10,0.56) 28%, rgba(64,10,10,0.2) 52%, rgba(64,10,10,0) 76%)",
    badgeIcon: "✿",
    headlineVi: { pre: "Du Xuân", accent: "An Khang", post: "cùng Di Sản." },
    headlineEn: { pre: "Lunar New Year", accent: "Heritage", post: "Capsule." },
    subVi: "Sắc mai vàng, đèn lồng đỏ Sài Gòn và phom dáng may đo thanh lịch cho những ngày đầu năm rạng rỡ.",
    subEn: "Blooming golden apricot blossoms, silk red lanterns, and refined Saigon tailoring for an auspicious new year.",
  },
  valentine: {
    src: "/media/campaigns/hero-valentine.webp",
    darkBackdrop: true,
    accentHex: "#F7B6C8",
    scrim: "linear-gradient(to top, rgba(48,10,24,0.88) 0%, rgba(48,10,24,0.54) 28%, rgba(48,10,24,0.2) 52%, rgba(48,10,24,0) 76%)",
    badgeIcon: "♥",
    headlineVi: { pre: "Quà Tặng", accent: "L'Amour", post: "tinh tế." },
    headlineEn: { pre: "Bespoke", accent: "L'Amour", post: "Gifting." },
    subVi: "Ánh nến nhung đỏ, miễn phí thêu Monogram đôi và hộp quà nhung sang trọng dành riêng cho 14/2.",
    subEn: "Candlelit velvet warmth, complimentary couple monogramming, and signature presentation for February 14th.",
  },
  "womens-day": {
    src: "/media/campaigns/hero-womens-day.webp",
    darkBackdrop: false,
    accentHex: "#8F3B47",
    scrim: "linear-gradient(to top, rgba(250,246,244,0.96) 0%, rgba(250,246,244,0.8) 34%, rgba(250,246,244,0.38) 58%, rgba(250,246,244,0) 82%)",
    badgeIcon: "❀",
    headlineVi: { pre: "Nghệ Thuật", accent: "Trao Quà", post: "tháng Ba." },
    headlineEn: { pre: "The Art of", accent: "March 8th", post: "Gifting." },
    subVi: "Gói quà thủ công, thiệp viết tay và những thiết kế tinh giản thanh lịch gửi trọn yêu thương ngày 8/3.",
    subEn: "Handcrafted gift wrapping, bespoke handwritten cards, and timeless pieces curated for Women's Day.",
  },
  reunification: {
    src: "/media/campaigns/hero-reunification.webp",
    darkBackdrop: true,
    accentHex: "#F7D368",
    scrim: "linear-gradient(to top, rgba(42,8,12,0.88) 0%, rgba(42,8,12,0.56) 28%, rgba(42,8,12,0.2) 52%, rgba(42,8,12,0) 76%)",
    badgeIcon: "★",
    headlineVi: { pre: "Đại Lễ 30/4", accent: "Tự Hào", post: "Sài Gòn." },
    headlineEn: { pre: "April 30th", accent: "Saigon", post: "Heritage." },
    subVi: "Kỷ niệm Ngày Thống Nhất Đất Nước 30/4 & Quốc Tế Lao Động 1/5 — nhập mã VN304 giảm ngay 15% bộ sưu tập may đo Sài Gòn.",
    subEn: "Celebrating Vietnam's April 30th Reunification Day — apply VN304 for 15% off our Saigon tailored capsule.",
  },
  "black-friday": {
    src: "/media/campaigns/hero-black-friday.webp",
    darkBackdrop: true,
    accentHex: "#F0CF7A",
    scrim: "linear-gradient(to top, rgba(5,5,7,0.9) 0%, rgba(5,5,7,0.58) 28%, rgba(5,5,7,0.22) 52%, rgba(5,5,7,0) 76%)",
    badgeIcon: "◆",
    headlineVi: { pre: "Black Friday", accent: "Private Vault", post: "-20%." },
    headlineEn: { pre: "Black Friday", accent: "Private Vault", post: "-20%." },
    subVi: "Tuần lễ Black Friday độc quyền duy nhất trong năm — nhập mã BLACKFRIDAY giảm ngay 20% trên các thiết kế biểu tượng.",
    subEn: "Our once-a-year Black Friday Private Vault — apply BLACKFRIDAY for 20% off limited signature menswear.",
  },
  spring: {
    src: "/media/campaigns/hero-spring.webp",
    darkBackdrop: false,
    accentHex: "#3C5939",
    scrim: "linear-gradient(to top, rgba(248,249,245,0.96) 0%, rgba(248,249,245,0.8) 34%, rgba(248,249,245,0.36) 58%, rgba(248,249,245,0) 82%)",
    badgeIcon: "❀",
    headlineVi: { pre: "Khúc Giao Mùa", accent: "Xuân", post: "thanh khiết." },
    headlineEn: { pre: "Fresh", accent: "Spring", post: "Tailoring." },
    subVi: "Sắc hoa đào buổi sớm, Cotton Piqué tổ ong thoáng khí và phom dáng nhẹ nhàng cho khởi đầu tươi mới.",
    subEn: "Morning cherry blossoms, breathable Honeycomb Cotton Piqué, and airy silhouettes for a crisp spring renewal.",
  },
  summer: {
    src: "/media/campaigns/hero-summer.webp",
    darkBackdrop: false,
    accentHex: "#9E4B22",
    scrim: "linear-gradient(to top, rgba(251,247,240,0.96) 0%, rgba(251,247,240,0.78) 34%, rgba(251,247,240,0.36) 58%, rgba(251,247,240,0) 82%)",
    badgeIcon: "☀",
    headlineVi: { pre: "Nắng Hạ", accent: "Riviera", post: "phóng khoáng." },
    headlineEn: { pre: "Sun-Drenched", accent: "Riviera", post: "Summer." },
    subVi: "Sợi Lanh Bỉ giặt Enzyme mát rượi và AirCool Piqué giải nhiệt trọn vẹn giữa nắng vàng biển xanh.",
    subEn: "Enzyme-washed Belgian Linen and AirCool Piqué engineered for effortless sunlit Mediterranean poise.",
  },
  autumn: {
    src: "/media/campaigns/hero-autumn.webp",
    darkBackdrop: true,
    accentHex: "#F4BE76",
    scrim: "linear-gradient(to top, rgba(36,19,10,0.88) 0%, rgba(36,19,10,0.54) 28%, rgba(36,19,10,0.2) 52%, rgba(36,19,10,0) 76%)",
    badgeIcon: "✦",
    headlineVi: { pre: "Sắc Thu", accent: "Di Sản", post: "nồng ấm." },
    headlineEn: { pre: "Golden Hour", accent: "Autumn", post: "Heritage." },
    subVi: "Ánh nắng thu vàng rực trên lá phong, áo khoác Bomber Twill và chất liệu Cotton Compact dày dặn.",
    subEn: "Golden-hour amber foliage, structured Twill Bomber layering, and heavyweight compact cotton textures.",
  },
  winter: {
    src: "/media/campaigns/hero-winter.webp",
    darkBackdrop: true,
    accentHex: "#C7DFF5",
    scrim: "linear-gradient(to top, rgba(14,22,32,0.88) 0%, rgba(14,22,32,0.56) 28%, rgba(14,22,32,0.22) 52%, rgba(14,22,32,0) 76%)",
    badgeIcon: "❄",
    headlineVi: { pre: "Mùa Đông", accent: "Lịch Lãm", post: "đích thực." },
    headlineEn: { pre: "Alpine", accent: "Winter", post: "Tailoring." },
    subVi: "Gió lạnh đầu đông bên khung cửa tuyết rơi, French Terry 340 GSM & áo khoác dạ giữ ấm trọn phom.",
    subEn: "Crisp alpine snowlight, 340 GSM loopback French Terry, and architectural winter coats built for enduring warmth.",
  },
};

export function NoirHero({
  campaignVideoSrc = process.env.NEXT_PUBLIC_CAMPAIGN_VIDEO_URL,
  heroBanners = [],
}: NoirHeroProps) {
  const t = useTranslations("home");
  const locale = useLocale();
  const isEn = locale === "en";
  const { theme } = useTheme();
  const campaign = useCampaign();
  const reducedMotion = useReducedMotion();

  const [mounted, setMounted] = useState(false);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const campaignPreset = CAMPAIGN_HERO_MEDIA[campaign.themeKey];
  const hasCampaignHero = Boolean(campaign.heroImageDesktop || campaignPreset?.src);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset to Scene 01 (Campaign Hero) whenever theme switches
  useEffect(() => {
    setActiveSceneIdx(0);
  }, [campaign.themeKey]);

  // 6.5s Couture Director's Cut auto-advance (paused on bespoke seasonal/holiday heroes so the festive scene stays iconic!)
  useEffect(() => {
    if (reducedMotion || campaignVideoSrc || lightboxOpen || hasCampaignHero) return;
    const id = window.setInterval(() => {
      setActiveSceneIdx((prev) => (prev + 1) % COUTURE_FILM_SCENES.length);
    }, SCENE_DURATION_MS);
    return () => window.clearInterval(id);
  }, [reducedMotion, campaignVideoSrc, lightboxOpen, hasCampaignHero]);

  const isDark = mounted && theme === "dark";
  const activeBanner = heroBanners[0];
  const customBannerDesktop =
    activeBanner?.image && activeBanner.image !== "/media/hero-desktop.png"
      ? activeBanner.image
      : null;

  const heroOverrideDesktop =
    campaign.heroImageDesktop || campaignPreset?.src || customBannerDesktop || null;
  const heroOverrideMobile =
    campaign.heroImageMobile ||
    campaignPreset?.src ||
    (customBannerDesktop ? activeBanner?.imageMobile || customBannerDesktop : null) ||
    heroOverrideDesktop;

  const activeScene =
    COUTURE_FILM_SCENES[activeSceneIdx] ?? COUTURE_FILM_SCENES[0];
  const totalScenes = COUTURE_FILM_SCENES.length;

  // Match typography & top scrim to the ACTUAL rendered hero photo brightness in both Light & Dark Mode:
  // - Dark campaign heroes (Tết, Noel, 30/4, Valentine, Black Friday, Autumn, Winter) -> ALWAYS dark surface + ivory ink
  // - Daylight campaign heroes (Spring, Summer, Women's Day) -> ALWAYS light surface + charcoal ink (even in Dark Mode!)
  // - Classic / secondary Couture Film scenes -> follows active Light/Dark photography
  const isDarkHeroSurface =
    activeSceneIdx === 0 && campaignPreset ? campaignPreset.darkBackdrop : isDark;
  const isLightCampaignHero =
    activeSceneIdx === 0 && Boolean(campaignPreset && !campaignPreset.darkBackdrop);
  const useDarkBackdropTypography = isDarkHeroSurface;

  const badgeText = isEn
    ? campaign.heroBadgeEn || campaign.nameEn
    : campaign.heroBadgeVi || campaign.nameVi;

  return (
    <section
      aria-label={t("heroOverline")}
      className="relative flex min-h-[100svh] items-end justify-center overflow-x-clip bg-canvas text-fg"
    >
      {/* Full-bleed Edge-to-Edge Dior/Gucci Campaign Hero Layer (flows cleanly under transparent top Header) */}
      <div
        data-glisse-backdrop=""
        className="absolute inset-0 z-0 overflow-hidden"
      >
        {campaignVideoSrc ? (
          <video
            src={campaignVideoSrc}
            poster={
              heroOverrideDesktop ||
              (isDark
                ? COUTURE_FILM_SCENES[0].darkDesktop
                : COUTURE_FILM_SCENES[0].lightDesktop)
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
                      !mounted || reducedMotion || lightboxOpen || !isActive || (idx === 0 && hasCampaignHero)
                        ? "scale(1.01)"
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
                        className="hidden object-cover object-[50%_18%] lg:block"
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
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: FILM_GRAIN_SVG }}
        />

        {/* Top Readability Scrim for Dior/Gucci Transparent Header at scrollY === 0 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44"
          style={{
            background: isDarkHeroSurface
              ? "linear-gradient(to bottom, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.24) 55%, transparent 100%)"
              : "linear-gradient(to bottom, rgba(255,255,255,0.74) 0%, rgba(255,255,255,0.3) 58%, transparent 100%)",
          }}
        />

        {/* Full-bleed Feathered Readability Scrim (spans inset-0 and fades cleanly to 0% alpha — zero horizontal seam!) */}
        {activeSceneIdx === 0 && campaignPreset ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: campaignPreset.scrim }}
          />
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas via-canvas/55 via-40% to-transparent"
          />
        )}
      </div>

      {/* Centered Lower-Third Dior / YSL Typography + Cinema HUD */}
      <div className="container-page relative z-10 flex w-full flex-col items-center pb-[76px] pt-28 text-center md:pb-12 md:pt-36">
        {/* Festive / Seasonal Edition Pill Badge */}
        {campaignPreset && badgeText && (
          <div
            className={cn(
              "mb-3 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] backdrop-blur-md",
              useDarkBackdropTypography
                ? "border-white/25 bg-black/45 text-[#FAF6EC]"
                : isLightCampaignHero
                  ? "border-black/15 bg-white/90 shadow-sm"
                  : "border-bronze/40 bg-surface/85 text-bronze"
            )}
            style={isLightCampaignHero ? { color: campaignPreset.accentHex } : undefined}
          >
            <span aria-hidden="true">{campaignPreset.badgeIcon}</span>
            <span>{badgeText}</span>
            <Sparkles className="h-3 w-3 opacity-80" aria-hidden="true" />
          </div>
        )}

        <p
          className={cn(
            "font-mono text-[10px] font-medium uppercase tracking-[0.16em] sm:text-[11px] sm:tracking-[0.26em]",
            useDarkBackdropTypography
              ? "text-[#EFE7D8]/95"
              : isLightCampaignHero
                ? "text-[#2E2E32]"
                : "text-fg-secondary"
          )}
        >
          {isEn
            ? campaign.heroOverlineEn || "MAISON MINH TIEN · CAMPAIGN FILM 2026"
            : campaign.heroOverlineVi || "MINH TIẾN · PHIM CHIẾN DỊCH 2026"}
        </p>

        <h1
          className={cn(
            "mt-2.5 max-w-4xl font-display text-[2.15rem] font-normal leading-[0.98] tracking-[-0.025em] sm:mt-4 sm:text-6xl lg:text-[5rem]",
            useDarkBackdropTypography
              ? "text-[#FAF8F3] drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]"
              : isLightCampaignHero
                ? "text-[#111113] drop-shadow-[0_2px_14px_rgba(255,255,255,0.65)]"
                : "text-fg"
          )}
        >
          {campaignPreset ? (
            isEn ? (
              <>
                {campaignPreset.headlineEn.pre}{" "}
                <em className="italic" style={{ color: campaignPreset.accentHex }}>
                  {campaignPreset.headlineEn.accent}
                </em>{" "}
                {campaignPreset.headlineEn.post}
              </>
            ) : (
              <>
                {campaignPreset.headlineVi.pre}{" "}
                <em className="italic" style={{ color: campaignPreset.accentHex }}>
                  {campaignPreset.headlineVi.accent}
                </em>{" "}
                {campaignPreset.headlineVi.post}
              </>
            )
          ) : isEn ? (
            <>
              Tailored <em className="italic text-bronze">modern</em> menswear.
            </>
          ) : (
            <>
              Nghệ thuật <em className="italic text-bronze">tối giản</em> nam giới.
            </>
          )}
        </h1>

        <p
          className={cn(
            "mt-2.5 max-w-xl text-sm leading-relaxed sm:mt-4 sm:text-base",
            useDarkBackdropTypography
              ? "text-[#F2ECE0]/95"
              : isLightCampaignHero
                ? "text-[#2E2E32]"
                : "text-fg-secondary"
          )}
        >
          {campaignPreset
            ? isEn
              ? campaignPreset.subEn
              : campaignPreset.subVi
            : t("heroText")}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-6 sm:mt-7">
          <Link
            href="/products"
            className={cn(
              "inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[2px] border px-8 text-xs font-medium uppercase tracking-[0.2em] transition-all duration-200 hover:opacity-90",
              useDarkBackdropTypography
                ? "border-[#FAF6EC] bg-[#FAF6EC] text-[#111111]"
                : isLightCampaignHero
                  ? "border-[#111113] bg-[#111113] text-[#FAF8F3]"
                  : "border-cta bg-cta text-cta-fg"
            )}
          >
            <span>
              {isEn ? "Explore Collection" : "Khám Phá Bộ Sưu Tập"}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <Link
            href="/ao-co-co"
            className={cn(
              "inline-flex min-h-[44px] items-center border-b pb-1 font-mono text-xs uppercase tracking-[0.18em] transition-opacity hover:opacity-75",
              useDarkBackdropTypography
                ? "border-white/50 text-[#FAF6EC]"
                : isLightCampaignHero
                  ? "border-[#111113]/50 text-[#111113]"
                  : "border-fg/40 text-fg"
            )}
          >
            {t("collared")}
          </Link>
        </div>

        {/* Restrained Bottom Cinema HUD */}
        <div
          className={cn(
            "mt-5 flex w-full flex-row items-center justify-between gap-3 border-t pt-3 text-left sm:mt-8 sm:pt-4",
            useDarkBackdropTypography
              ? "border-white/20"
              : isLightCampaignHero
                ? "border-black/15"
                : "border-line"
          )}
        >
          {/* Bottom-left: 01 / 04 readout + chapter title + 4 hairline progress bars */}
          <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-5">
            <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums sm:gap-3 sm:text-xs">
              <span
                className={cn(
                  "font-semibold",
                  useDarkBackdropTypography
                    ? "text-white"
                    : isLightCampaignHero
                      ? "text-[#111113]"
                      : "text-fg"
                )}
              >
                {activeScene.code} / {String(totalScenes).padStart(2, "0")}
              </span>
              <span
                style={campaignPreset ? { color: campaignPreset.accentHex } : undefined}
                className="text-bronze"
              >
                ·
              </span>
              <span
                className={cn(
                  "truncate uppercase tracking-[0.16em] sm:tracking-[0.2em]",
                  useDarkBackdropTypography
                    ? "text-white/85"
                    : isLightCampaignHero
                      ? "text-[#3A3A3E]"
                      : "text-fg-secondary"
                )}
              >
                {isEn
                  ? activeScene.title
                  : SCENE_LABELS_VI[activeScene.id] ?? activeScene.title}
              </span>
            </div>

            <div
              role="tablist"
              aria-label={isEn ? "Film chapters" : "Chương phim"}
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
                    <span
                      className={cn(
                        "relative block h-[2px] w-full overflow-hidden",
                        useDarkBackdropTypography
                          ? "bg-white/25"
                          : isLightCampaignHero
                            ? "bg-black/20"
                            : "bg-line"
                      )}
                    >
                      <motion.span
                        key={isActive ? `active-${activeSceneIdx}-${lightboxOpen}` : `idle-${idx}`}
                        initial={{ scaleX: isDone ? 1 : isActive ? 0 : 0 }}
                        animate={{
                          scaleX: isActive
                            ? reducedMotion || lightboxOpen || hasCampaignHero
                              ? 1
                              : 1
                            : isDone
                              ? 1
                              : 0,
                        }}
                        transition={{
                          duration:
                            isActive && !reducedMotion && !lightboxOpen && !hasCampaignHero
                              ? SCENE_DURATION_MS / 1000
                              : 0.22,
                          ease: "linear",
                        }}
                        style={
                          isActive && campaignPreset
                            ? { backgroundColor: campaignPreset.accentHex }
                            : undefined
                        }
                        className={cn(
                          "block h-full w-full origin-left",
                          isActive
                            ? "bg-bronze"
                            : isDone
                              ? useDarkBackdropTypography
                                ? "bg-white"
                                : isLightCampaignHero
                                  ? "bg-[#111113]"
                                  : "bg-fg"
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
              className={cn(
                "inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-[2px] border px-3 font-mono text-[10px] font-medium uppercase tracking-[0.14em] transition-opacity hover:opacity-90 sm:min-h-[44px] sm:gap-2 sm:px-4 sm:text-[11px] sm:tracking-[0.16em]",
                useDarkBackdropTypography
                  ? "border-white/40 bg-black/50 text-white backdrop-blur-md"
                  : isLightCampaignHero
                    ? "border-[#111113] bg-[#111113] text-[#FAF8F3]"
                    : "border-cta bg-cta text-cta-fg"
              )}
            >
              <Film className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEn ? "Watch Full Film" : "Xem Trọn Phim"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2.39:1 Anamorphic Widescreen Cinema Lightbox */}
      <FashionFilmLightbox
        open={lightboxOpen}
        initialSceneIndex={activeSceneIdx}
        onClose={() => setLightboxOpen(false)}
      />
    </section>
  );
}

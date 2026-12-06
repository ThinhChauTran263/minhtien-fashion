"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { useLocale } from "next-intl";
import {
  startCinemaAmbient,
  stopCinemaAmbient,
  useAtelierAudio,
} from "@/lib/atelier-audio";
import { localizeProductName } from "@/lib/catalog-i18n";
import {
  LOOKBOOK_MEDIA,
  MEDIA_DAYLIGHT,
  MEDIA_HERO,
  MEDIA_HERO_LIGHT,
  PRODUCT_MEDIA_MAP,
} from "@/lib/catalog-media";
import { cn, formatPrice } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";

export interface FilmScene {
  id: string;
  code: string;
  title: string;
  subtitleVi: string;
  subtitleEn: string;
  lightDesktop: string;
  lightMobile?: string;
  darkDesktop: string;
  darkMobile?: string;
  kenBurnsFrom: string;
  kenBurnsTo: string;
  product: {
    slug: string;
    name: string;
    price: number;
    thumbnail: string;
  };
}

export const COUTURE_FILM_SCENES: FilmScene[] = [
  {
    id: "la-maison",
    code: "01",
    title: "LA MAISON",
    subtitleVi: "Ánh sáng thủ công & tỷ lệ chuẩn mực tại xưởng may Sài Gòn.",
    subtitleEn: "Architectural tailoring sculpted in daylight & obsidian contrast.",
    lightDesktop: MEDIA_HERO_LIGHT.desktop,
    lightMobile: MEDIA_HERO_LIGHT.mobile,
    darkDesktop: MEDIA_HERO.desktop,
    darkMobile: MEDIA_HERO.mobile,
    kenBurnsFrom: "scale(1.0) translate3d(0, 0, 0)",
    kenBurnsTo: "scale(1.08) translate3d(0, -1%, 0)",
    product: {
      slug: "polo-premium-navy",
      name: "Polo Premium Navy",
      price: 329000,
      thumbnail: PRODUCT_MEDIA_MAP["polo-premium-navy"],
    },
  },
  {
    id: "silhouette",
    code: "02",
    title: "SILHOUETTE",
    subtitleVi: "Đường cắt sắc nét trên nền vải Oxford chải kỹ dài sợi.",
    subtitleEn: "Razor collar architecture crafted in long-staple combed Oxford.",
    lightDesktop: MEDIA_DAYLIGHT.collared,
    darkDesktop: LOOKBOOK_MEDIA[0].image,
    kenBurnsFrom: "scale(1.04) translate3d(-1.5%, 0, 0)",
    kenBurnsTo: "scale(1.08) translate3d(1.5%, 0, 0)",
    product: {
      slug: "so-mi-oxford-xanh",
      name: "Sơ Mi Oxford Xanh",
      price: 429000,
      thumbnail: PRODUCT_MEDIA_MAP["so-mi-oxford-xanh"],
    },
  },
  {
    id: "savoir-faire",
    code: "03",
    title: "SAVOIR-FAIRE",
    subtitleVi: "Cận cảnh bề mặt dệt tổ ong Piqué & lanh Bỉ thoáng khí.",
    subtitleEn: "Honeycomb Piqué & Belgian slub linen weave in 240 GSM balance.",
    lightDesktop: "/media/fabric-pique.png",
    darkDesktop: "/media/fabric-linen.png",
    kenBurnsFrom: "scale(1.06) translate3d(1.5%, -1.5%, 0)",
    kenBurnsTo: "scale(1.11) translate3d(-1.5%, 1.5%, 0)",
    product: {
      slug: "so-mi-linen-be",
      name: "Sơ Mi Linen Be",
      price: 529000,
      thumbnail: PRODUCT_MEDIA_MAP["so-mi-linen-be"],
    },
  },
  {
    id: "soiree",
    code: "04",
    title: "SOIRÉE",
    subtitleVi: "Phom dáng buổi tối cân bằng giữa cấu trúc và độ rũ tự nhiên.",
    subtitleEn: "Evening silhouettes balancing structured shoulders and effortless drape.",
    lightDesktop: MEDIA_DAYLIGHT.crewneck,
    darkDesktop: LOOKBOOK_MEDIA[2].image,
    kenBurnsFrom: "scale(1.1) translate3d(0, 0, 0)",
    kenBurnsTo: "scale(1.02) translate3d(0, 0, 0)",
    product: {
      slug: "ao-khoac-bomber-olive",
      name: "Áo Khoác Bomber Olive",
      price: 699000,
      thumbnail: PRODUCT_MEDIA_MAP["ao-khoac-bomber-olive"],
    },
  },
];

export const SCENE_DURATION_MS = 6500;

interface FashionFilmLightboxProps {
  open: boolean;
  onClose: () => void;
  initialSceneIndex?: number;
  campaignVideoSrc?: string;
}

export function FashionFilmLightbox({
  open,
  onClose,
  initialSceneIndex = 0,
  campaignVideoSrc,
}: FashionFilmLightboxProps) {
  const locale = useLocale();
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const { enabled: audioEnabled, setEnabled: setAudioEnabled } = useAtelierAudio();

  const [mounted, setMounted] = useState(false);
  const [sceneIndex, setSceneIndex] = useState(initialSceneIndex);
  const [playing, setPlaying] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setSceneIndex(initialSceneIndex);
    setPlaying(!reducedMotion);
    setElapsedSec(initialSceneIndex * 6);
  }, [open, initialSceneIndex, reducedMotion]);

  // Body scroll lock + ESC listener
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  // Scene progression + live theater timecode while playing
  useEffect(() => {
    if (!open || !playing || reducedMotion || campaignVideoSrc) return;

    const sceneTimer = window.setInterval(() => {
      setSceneIndex((prev) => (prev + 1) % COUTURE_FILM_SCENES.length);
    }, SCENE_DURATION_MS);

    const clockTimer = window.setInterval(() => {
      setElapsedSec((s) => (s + 1) % 3600);
    }, 1000);

    return () => {
      window.clearInterval(sceneTimer);
      window.clearInterval(clockTimer);
    };
  }, [open, playing, reducedMotion, campaignVideoSrc]);

  // Private Salon Ambient Audio: active only while open + playing + audio opted in
  useEffect(() => {
    if (open && playing && audioEnabled) {
      startCinemaAmbient();
    } else {
      stopCinemaAmbient();
    }
    return () => {
      stopCinemaAmbient();
    };
  }, [open, playing, audioEnabled]);

  if (!mounted) return null;

  const isDark = theme === "dark";
  const activeScene = COUTURE_FILM_SCENES[sceneIndex] ?? COUTURE_FILM_SCENES[0];
  const mm = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
  const ss = String(elapsedSec % 60).padStart(2, "0");

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="fashion-film-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Maison Minh Tiến Campaign Film 2026"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          className="fixed inset-0 z-[150] isolate flex flex-col justify-between overflow-y-auto bg-canvas/95 p-4 text-fg backdrop-blur-xl sm:p-6 md:p-10"
        >
          {/* Click-outside backdrop */}
          <div
            aria-hidden="true"
            onClick={onClose}
            className="fixed inset-0 z-0"
          />

          {/* Top Screening Bar */}
          <div className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-bronze">
                MAISON MINH TIẾN · DIRECTOR&apos;S CUT
              </span>
              <span className="hidden font-mono text-xs tabular-nums text-fg-muted sm:inline">
                00:{mm}:{ss}:00
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="cinema-audio-toggle"
                onClick={() => {
                  const next = !audioEnabled;
                  setAudioEnabled(next);
                  if (next && open && playing) {
                    startCinemaAmbient();
                  } else {
                    stopCinemaAmbient();
                  }
                }}
                aria-pressed={audioEnabled}
                aria-label={
                  locale === "en"
                    ? audioEnabled
                      ? "Mute salon ambient audio"
                      : "Enable salon ambient audio"
                    : audioEnabled
                      ? "Tắt âm thanh phòng chiếu"
                      : "Bật âm thanh phòng chiếu"
                }
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] border border-line bg-surface px-3.5 font-mono text-[11px] uppercase tracking-wider text-fg transition-colors hover:border-bronze"
              >
                {audioEnabled ? (
                  <Volume2 className="h-4 w-4 text-bronze" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4 text-fg-muted" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {audioEnabled
                    ? locale === "en"
                      ? "Sound On"
                      : "Âm thanh"
                    : locale === "en"
                      ? "Sound Off"
                      : "Tắt tiếng"}
                </span>
              </button>

              <button
                type="button"
                data-testid="film-lightbox-close"
                onClick={onClose}
                aria-label={locale === "en" ? "Close theater" : "Đóng rạp chiếu"}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[2px] border border-line bg-surface px-3.5 font-mono text-[11px] uppercase tracking-wider text-fg transition-colors hover:border-bronze"
              >
                <span className="hidden sm:inline">
                  {locale === "en" ? "Close" : "Đóng"}
                </span>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 2.39:1 Anamorphic Widescreen Screening Stage */}
          <div className="relative z-10 mx-auto my-auto w-full max-w-6xl">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[2px] border border-line bg-canvas md:aspect-[2.39/1]">
              {campaignVideoSrc ? (
                <video
                  src={campaignVideoSrc}
                  poster={isDark ? MEDIA_HERO.desktop : MEDIA_HERO_LIGHT.desktop}
                  autoPlay={playing}
                  muted
                  loop
                  playsInline
                  controls
                  className="h-full w-full object-cover"
                />
              ) : (
                COUTURE_FILM_SCENES.map((scene, idx) => {
                  const isActive = idx === sceneIndex;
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
                            reducedMotion || !isActive
                              ? scene.kenBurnsFrom
                              : scene.kenBurnsTo,
                          transition: reducedMotion
                            ? "none"
                            : `transform ${SCENE_DURATION_MS}ms linear`,
                        }}
                      >
                        <Image
                          src={isDark ? scene.darkDesktop : scene.lightDesktop}
                          alt={scene.title}
                          fill
                          priority={idx === 0}
                          sizes="(min-width: 1280px) 1152px, 95vw"
                          className="object-cover object-center"
                        />
                      </div>
                    </div>
                  );
                })
              )}

              {/* Letterbox Subtitle Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-canvas/95 via-canvas/45 to-transparent"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 px-5 sm:bottom-6 sm:px-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-bronze">
                  {activeScene.code} · {activeScene.title}
                </p>
                <p className="mt-1 max-w-xl font-display text-xl font-normal text-fg sm:text-2xl">
                  {locale === "en" ? activeScene.subtitleEn : activeScene.subtitleVi}
                </p>
              </div>
            </div>

            {/* Scene Chapter Strip + Play/Pause */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {COUTURE_FILM_SCENES.map((scene, idx) => {
                  const active = idx === sceneIndex;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => setSceneIndex(idx)}
                      className={cn(
                        "flex min-h-[44px] items-center gap-2 rounded-[2px] border px-3 font-mono text-[11px] uppercase tracking-wider transition-colors",
                        active
                          ? "border-bronze bg-surface text-fg"
                          : "border-line bg-canvas text-fg-muted hover:border-line-strong hover:text-fg"
                      )}
                    >
                      <span className="text-bronze">{scene.code}</span>
                      <span className="hidden sm:inline">{scene.title}</span>
                    </button>
                  );
                })}
              </div>

              {!campaignVideoSrc && (
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-line bg-surface px-4 font-mono text-[11px] uppercase tracking-wider text-fg transition-colors hover:border-bronze"
                >
                  {playing ? (
                    <>
                      <Pause className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
                      <span>{locale === "en" ? "Pause" : "Tạm dừng"}</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
                      <span>{locale === "en" ? "Play" : "Phát tiếp"}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Bottom Shoppable Film Bar */}
          <div className="relative z-10 mx-auto w-full max-w-6xl border-t border-line pt-4">
            <div className="flex flex-col gap-3 rounded-[2px] border border-line bg-surface/90 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex items-center gap-3.5">
                <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-[2px] border border-line bg-elevated">
                  <Image
                    src={activeScene.product.thumbnail}
                    alt={localizeProductName(
                      activeScene.product.slug,
                      activeScene.product.name,
                      locale
                    )}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
                    {locale === "en" ? "Featured in Scene" : "Thiết kế trong cảnh"} ·{" "}
                    {activeScene.code}
                  </p>
                  <p className="truncate font-display text-lg font-medium text-fg sm:text-xl">
                    {localizeProductName(
                      activeScene.product.slug,
                      activeScene.product.name,
                      locale
                    )}
                  </p>
                  <p className="font-mono text-xs tabular-nums text-fg-secondary">
                    {formatPrice(activeScene.product.price)}
                  </p>
                </div>
              </div>

              <Link
                href={`/san-pham/${activeScene.product.slug}`}
                data-testid="film-shop-cta"
                onClick={onClose}
                className="btn-primary min-h-[44px] w-full gap-2 px-5 sm:w-auto"
              >
                <span>
                  {locale === "en"
                    ? "Shop Look in Scene"
                    : "Mua thiết kế trong cảnh này"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

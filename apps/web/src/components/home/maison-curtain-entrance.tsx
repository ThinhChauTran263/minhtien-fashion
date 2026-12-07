"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { useCampaign } from "@/components/campaign-provider";
import { CurtainDoorArtwork } from "./curtain-artwork";

const LEGACY_CURTAIN_STORAGE_KEY = "mtf_curtain_seen";
const CURTAIN_HOLD_MS = 1050;
const CURTAIN_SLIDE_MS = 920;

// Module-scoped flag resets automatically on every full page open or browser reload,
// while preventing intrusive replay during in-app client-side route navigation.
let curtainPlayedInDocument = false;

type CurtainPhase = "holding" | "opening" | "done";

export function MaisonCurtainEntrance() {
  const locale = useLocale();
  const campaign = useCampaign();
  const [phase, setPhase] = useState<CurtainPhase>(() =>
    curtainPlayedInDocument ? "done" : "holding"
  );

  const dismiss = useCallback(() => {
    curtainPlayedInDocument = true;
    setPhase("done");
  }, []);

  useEffect(() => {
    try {
      window.sessionStorage.removeItem(LEGACY_CURTAIN_STORAGE_KEY);
    } catch {
      // Ignore storage access restriction
    }

    const params = new URLSearchParams(window.location.search);
    const forceReplay = params.get("curtain") === "1";
    const holdOverride = params.get("curtain") === "hold";
    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced && !holdOverride) {
      dismiss();
      return;
    }

    if (curtainPlayedInDocument && !forceReplay && !holdOverride) {
      setPhase("done");
      return;
    }

    curtainPlayedInDocument = true;
    if (forceReplay || holdOverride) {
      setPhase("holding");
    }

    if (holdOverride) {
      return;
    }

    let raf1 = 0;
    let raf2 = 0;
    let openTimer = 0;
    let cleanupTimer = 0;

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        openTimer = window.setTimeout(() => {
          setPhase((current) => (current === "holding" ? "opening" : current));
        }, CURTAIN_HOLD_MS);

        cleanupTimer = window.setTimeout(() => {
          setPhase("done");
        }, CURTAIN_HOLD_MS + CURTAIN_SLIDE_MS + 160);
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(openTimer);
      window.clearTimeout(cleanupTimer);
    };
  }, [dismiss]);

  useEffect(() => {
    if (phase === "done") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, dismiss]);

  if (phase === "done") return null;

  const isOpening = phase === "opening";

  const curtainPalette: Record<
    string,
    { door: string; crest: string; title: string; sub: string; greetingVi: string; greetingEn: string; emblem: string }
  > = {
    christmas: {
      door: "bg-gradient-to-b from-[#071D15] via-[#0E2F23] to-[#071D15] border-[#E4B852]/40",
      crest: "border-[#E4B852]/75 bg-[#061D15] shadow-[0_20px_70px_rgba(0,0,0,0.72),0_0_40px_rgba(228,184,82,0.22)] ring-1 ring-inset ring-[#E4B852]/35",
      title: "text-[#FFF9EC]",
      sub: "text-[#F5D88A]",
      greetingVi: "MERRY CHRISTMAS · AN LÀNH & ẤM ÁP",
      greetingEn: "MERRY CHRISTMAS · ATELIER OF DREAMS",
      emblem: "❄  ✦  ❄",
    },
    tet: {
      door: "bg-gradient-to-b from-[#5E0A0A] via-[#841312] to-[#5E0A0A] border-[#F0C65A]/45",
      crest: "border-[#F0C65A]/80 bg-[#4A0808] shadow-[0_20px_70px_rgba(0,0,0,0.72),0_0_45px_rgba(240,198,90,0.28)] ring-1 ring-inset ring-[#F0C65A]/35",
      title: "text-[#FFF8E6]",
      sub: "text-[#FFE07D]",
      greetingVi: "CHÚC MỪNG NĂM MỚI · VẠN SỰ AN KHANG",
      greetingEn: "HAPPY LUNAR NEW YEAR · HERITAGE EDITION",
      emblem: "✿  ✦  ✿",
    },
    valentine: {
      door: "bg-gradient-to-b from-[#3E0B1D] via-[#5F142D] to-[#3E0B1D] border-[#F4B4C6]/55",
      crest: "border-[#F4B4C6]/50 bg-[#4A0F23]/95 shadow-[0_0_50px_rgba(244,180,198,0.22)]",
      title: "text-[#FFF4F7]",
      sub: "text-[#F7B6C8]",
      greetingVi: "HAPPY VALENTINE'S DAY · L'AMOUR ATELIER",
      greetingEn: "HAPPY VALENTINE'S DAY · L'AMOUR ATELIER",
      emblem: "♥  ✦  ♥",
    },
    "womens-day": {
      door: "bg-gradient-to-b from-[#54222B] via-[#75323E] to-[#54222B] border-[#F7CCD2]/55",
      crest: "border-[#F7CCD2]/50 bg-[#622933]/95 shadow-[0_0_50px_rgba(247,204,210,0.2)]",
      title: "text-[#FFF6F7]",
      sub: "text-[#FAD5DA]",
      greetingVi: "CHÚC MỪNG NGÀY QUỐC TẾ PHỤ NỮ 8/3",
      greetingEn: "INTERNATIONAL WOMEN'S DAY · MARCH 8TH",
      emblem: "❀  ✦  ❀",
    },
    reunification: {
      door: "bg-gradient-to-b from-[#54090C] via-[#7E1216] to-[#54090C] border-[#F5CE5E]/50",
      crest: "border-[#F5CE5E]/85 bg-[#4D080B] shadow-[0_20px_70px_rgba(0,0,0,0.75),0_0_45px_rgba(245,206,94,0.28)] ring-1 ring-inset ring-[#F5CE5E]/35",
      title: "text-[#FFF9EC]",
      sub: "text-[#FFE17D]",
      greetingVi: "ĐẠI LỄ 30/4 – 1/5 · TỰ HÀO THỐNG NHẤT",
      greetingEn: "APRIL 30TH · SAIGON REUNIFICATION DAY",
      emblem: "★  30 / 04  ★",
    },
    "black-friday": {
      door: "bg-gradient-to-b from-[#040406] via-[#0C0D10] to-[#040406] border-[#E8C56C]/45",
      crest: "border-[#E8C56C]/80 bg-[#08080A] shadow-[0_20px_70px_rgba(0,0,0,0.85),0_0_45px_rgba(232,197,108,0.24)] ring-1 ring-inset ring-[#E8C56C]/35",
      title: "text-[#FFFDF8]",
      sub: "text-[#F0CF7A]",
      greetingVi: "BLACK FRIDAY · PRIVATE VAULT -20%",
      greetingEn: "BLACK FRIDAY · PRIVATE VAULT -20%",
      emblem: "◆  BLACK FRIDAY  ◆",
    },
    spring: {
      door: "bg-gradient-to-b from-[#EEF4EB] via-[#F7FAF5] to-[#EAEFE6] border-[#6C8B68]/50 [[data-theme=dark]_&]:from-[#142016] [[data-theme=dark]_&]:via-[#1D2D1F] [[data-theme=dark]_&]:to-[#142016]",
      crest: "border-[#6C8B68]/45 bg-[#F6FAF4]/95 [[data-theme=dark]_&]:bg-[#172419]/95",
      title: "text-fg",
      sub: "text-bronze",
      greetingVi: "CHÀO XUÂN THANH KHIẾT · SPRING ATELIER",
      greetingEn: "WELCOME SPRING · LIGHT TAILORING",
      emblem: "❀  SPRING  ❀",
    },
    summer: {
      door: "bg-gradient-to-b from-[#FDF5E8] via-[#FAF1E1] to-[#F4E7D1] border-[#C97B4B]/50 [[data-theme=dark]_&]:from-[#10202C] [[data-theme=dark]_&]:via-[#183042] [[data-theme=dark]_&]:to-[#10202C]",
      crest: "border-[#C97B4B]/50 bg-[#FDF7EC]/95 [[data-theme=dark]_&]:bg-[#132635]/95",
      title: "text-fg",
      sub: "text-bronze",
      greetingVi: "NẮNG HẠ RIVIERA · SUMMER CAPSULE",
      greetingEn: "RIVIERA SUMMER · BELGIAN LINEN",
      emblem: "☀  RIVIERA  ☀",
    },
    autumn: {
      door: "bg-gradient-to-b from-[#26130A] via-[#3E2012] to-[#26130A] border-[#E5A55E]/55",
      crest: "border-[#E5A55E]/50 bg-[#2F180D]/95 shadow-[0_0_50px_rgba(229,165,94,0.2)]",
      title: "text-[#FDF4E8]",
      sub: "text-[#F2BE7A]",
      greetingVi: "SẮC THU DI SẢN · AUTUMN HERITAGE",
      greetingEn: "GOLDEN HOUR · AUTUMN HERITAGE",
      emblem: "✦  AUTUMN  ✦",
    },
    winter: {
      door: "bg-gradient-to-b from-[#0E1824] via-[#19283B] to-[#0E1824] border-[#C7DFF5]/45",
      crest: "border-[#C7DFF5]/45 bg-[#132030]/95 shadow-[0_0_50px_rgba(199,223,245,0.18)]",
      title: "text-[#F3F8FD]",
      sub: "text-[#CBE2F8]",
      greetingVi: "ĐÔNG LỊCH LÃM · ALPINE WINTER",
      greetingEn: "ALPINE WINTER · TAILORING",
      emblem: "❄  WINTER  ❄",
    },
    classic: {
      door: "bg-elevated border-bronze/40 [[data-theme=dark]_&]:bg-canvas",
      crest: "border-bronze/35 bg-elevated/95 [[data-theme=dark]_&]:bg-canvas/95",
      title: "text-fg",
      sub: "text-bronze",
      greetingVi: "XƯỞNG MAY · SÀI GÒN — THỜI TRANG NAM",
      greetingEn: "ATELIER · SAIGON — MENSWEAR",
      emblem: "✦",
    },
  };

  const palette = curtainPalette[campaign.themeKey] || curtainPalette.classic;

  return (
    <div
      data-testid="maison-curtain"
      role="presentation"
      onClick={dismiss}
      className={
        isOpening
          ? "pointer-events-none fixed inset-0 z-[250] overflow-hidden"
          : "fixed inset-0 z-[250] cursor-pointer overflow-hidden"
      }
    >
      {/* Left Grand Illustrated Door */}
      <div
        className={`absolute inset-y-0 left-0 w-1/2 border-r will-change-transform ${palette.door}`}
        style={{
          transform: isOpening ? "translate3d(-100%, 0, 0)" : "translate3d(0, 0, 0)",
          transition: `transform ${CURTAIN_SLIDE_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`,
        }}
      >
        <CurtainDoorArtwork theme={campaign.themeKey} side="left" />
      </div>

      {/* Right Grand Illustrated Door */}
      <div
        onTransitionEnd={(e) => {
          if (isOpening && e.propertyName === "transform") {
            setPhase("done");
          }
        }}
        className={`absolute inset-y-0 right-0 w-1/2 border-l will-change-transform ${palette.door}`}
        style={{
          transform: isOpening ? "translate3d(100%, 0, 0)" : "translate3d(0, 0, 0)",
          transition: `transform ${CURTAIN_SLIDE_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`,
        }}
      >
        <CurtainDoorArtwork theme={campaign.themeKey} side="right" />
      </div>

      {/* Centered Gilded Seam + Grand Maison Medallion Crest */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center will-change-[opacity,transform]"
        style={{
          opacity: isOpening ? 0 : 1,
          transform: isOpening ? "scale(0.96)" : "scale(1)",
          transition: "opacity 320ms ease-out, transform 380ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-bronze/45" />

        <div className={`relative rounded-[3px] border px-8 py-6 backdrop-blur-md sm:px-12 sm:py-8 ${palette.crest}`}>
          {palette.emblem && (
            <p className={`mb-2.5 font-mono text-xs tracking-[0.42em] ${palette.sub}`}>
              {palette.emblem}
            </p>
          )}
          <p className={`font-display text-2xl font-normal tracking-[0.42em] sm:text-4xl ${palette.title}`}>
            MINH TIẾN
          </p>
          <p className={`mt-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.28em] sm:text-[11px] ${palette.sub}`}>
            {locale === "en" ? palette.greetingEn : palette.greetingVi}
          </p>
          <p className={`mt-1.5 font-mono text-[9px] uppercase tracking-[0.26em] opacity-75 ${palette.title}`}>
            {locale === "en"
              ? campaign.curtainSubEn || "ATELIER · SAIGON — MENSWEAR"
              : campaign.curtainSubVi || "XƯỞNG MAY · SÀI GÒN — THỜI TRANG NAM"}
          </p>
        </div>
      </div>
    </div>
  );
}

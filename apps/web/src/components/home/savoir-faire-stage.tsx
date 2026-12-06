"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { LOOKBOOK_MEDIA, MEDIA_DAYLIGHT } from "@/lib/catalog-media";
import { drive } from "@/lib/scroll-engine";
import { clamp, easeOutCubic, range } from "@/lib/scroll-math";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";

const LEG_PATHS = [
  "M 70 250 C 180 120, 290 120, 355 210",
  "M 355 210 C 445 310, 560 95, 650 185",
  "M 650 185 C 745 275, 845 95, 935 165",
  "M 935 165 C 1005 220, 1085 155, 1140 130",
];

const TARGET_GSM = 240;

export function SavoirFaireStage() {
  const locale = useLocale();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  const stageRef = useRef<HTMLElement>(null);
  const legRefs = useRef<Array<SVGPathElement | null>>([]);
  const riderRef = useRef<SVGGElement>(null);
  const gsmRef = useRef<HTMLSpanElement>(null);
  const lastStepRef = useRef(-1);

  const steps = [
    {
      numeral: "I",
      title: locale === "en" ? "Fiber Selection" : "I. Chọn Sợi",
      body:
        locale === "en"
          ? "Extra-long staple combed cotton and European flax screened for tensile purity."
          : "Tuyển chọn sợi bông chải kỹ dài sợi & lanh châu Âu đồng đều độ mảnh.",
    },
    {
      numeral: "II",
      title: locale === "en" ? "Atelier Milling" : "II. Dệt Vải",
      body:
        locale === "en"
          ? "Dense 240 GSM double-mercerized jersey and breathable honeycomb pique weave."
          : "Dệt mật độ cao 240 GSM xử lý double-mercerized chống xù và giữ bề mặt mịn lì.",
    },
    {
      numeral: "III",
      title: locale === "en" ? "Pattern Drafting" : "III. Cắt Rập",
      body:
        locale === "en"
          ? "Architectural shoulder slope and collar stand drafted on real Vietnamese proportions."
          : "Cắt rập theo tỷ lệ vai – ngực nam giới Việt giúp đứng cổ áo tự nhiên không gượng.",
    },
    {
      numeral: "IV",
      title: locale === "en" ? "Couture Finishing" : "IV. Hoàn Thiện",
      body:
        locale === "en"
          ? "Single-needle reinforced seams, horn-tone buttons, and hand-pressed steam drape."
          : "May đơn kim mật độ cao, đính khuy hoàn thiện thủ công và hấp giữ phom chuẩn mực.",
    },
  ];

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const stop = drive(stage, (p) => {
      const u = range(p, 0.08, 0.9) * LEG_PATHS.length;
      const active = clamp(Math.floor(Math.min(u, LEG_PATHS.length - 0.001)), 0, LEG_PATHS.length - 1);

      legRefs.current.forEach((path, i) => {
        if (!path) return;
        const k = easeOutCubic(clamp(u - i, 0, 1));
        path.style.strokeDashoffset = String((1 - k).toFixed(4));

        if (i === active && riderRef.current) {
          const totalLen = path.getTotalLength();
          const pt = path.getPointAtLength(totalLen * k);
          riderRef.current.setAttribute(
            "transform",
            `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`
          );
        }
      });

      if (gsmRef.current) {
        const gsm = Math.round(easeOutCubic(clamp(u / LEG_PATHS.length, 0, 1)) * TARGET_GSM);
        gsmRef.current.textContent = String(gsm);
      }

      if (active !== lastStepRef.current) {
        lastStepRef.current = active;
        setActiveStep(active);
      }
    });

    return stop;
  }, []);

  const isDark = mounted && theme === "dark";
  const bgImg = isDark ? LOOKBOOK_MEDIA[1].image : MEDIA_DAYLIGHT.savoirFaire;
  const currentStep = steps[activeStep] ?? steps[0];

  return (
    <section
      ref={stageRef}
      aria-labelledby="savoir-faire-heading"
      style={{ height: "180svh" }}
      className="relative border-b border-line bg-elevated text-fg"
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-center overflow-hidden">
        {/* Subtle Editorial Backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <Image
            src={bgImg}
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-elevated via-elevated/80 to-elevated" />
        </div>

        <div className="container-page relative z-10 w-full space-y-8 py-20">
          {/* Header + Live GSM Readout */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
            <div>
              <p className="overline-text">
                {locale === "en"
                  ? "Savoir-Faire · Pattern Architecture"
                  : "Kỹ Nghệ May Đo · Kiến Trúc Phom Dáng"}
              </p>
              <h2
                id="savoir-faire-heading"
                className="mt-2 font-display text-3xl font-normal text-fg md:text-5xl"
              >
                {locale === "en" ? (
                  <>
                    Four stages of <em className="italic text-bronze">craftsmanship</em>
                  </>
                ) : (
                  <>
                    Bốn công đoạn <em className="italic text-bronze">chế tác</em>
                  </>
                )}
              </h2>
            </div>

            <p aria-live="off" className="font-mono text-xs uppercase tracking-[0.2em] text-fg-secondary">
              {locale === "en" ? "Weight Spec" : "Định Lượng Vải"}{" "}
              <span ref={gsmRef} className="ml-2 text-2xl font-semibold tabular-nums text-fg">
                0
              </span>{" "}
              <span className="text-bronze">GSM</span>
            </p>
          </div>

          {/* Drawn Couture Stitch Path */}
          <div className="relative w-full">
            <svg
              viewBox="0 0 1200 320"
              role="img"
              aria-label={
                locale === "en"
                  ? "Four stages of Minh Tiến tailoring craftsmanship"
                  : "Bốn công đoạn may đo Minh Tiến"
              }
              className="h-auto w-full overflow-visible"
            >
              {/* Faint ghost pattern line */}
              <g
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1.5"
                strokeDasharray="4 7"
                className="text-fg"
              >
                {LEG_PATHS.map((d, i) => (
                  <path key={`ghost-${i}`} d={d} />
                ))}
              </g>

              {/* Animated stitch legs */}
              <g fill="none" strokeWidth="2.2" strokeLinecap="round">
                {LEG_PATHS.map((d, i) => (
                  <path
                    key={`leg-${i}`}
                    ref={(el) => {
                      legRefs.current[i] = el;
                    }}
                    d={d}
                    pathLength={1}
                    strokeDasharray="1 1"
                    strokeDashoffset="1"
                    className={i % 2 === 0 ? "stroke-fg" : "stroke-bronze"}
                  />
                ))}
              </g>

              {/* Milestone anchor nodes */}
              {[
                [70, 250],
                [355, 210],
                [650, 185],
                [935, 165],
                [1140, 130],
              ].map(([cx, cy], idx) => (
                <circle
                  key={idx}
                  cx={cx}
                  cy={cy}
                  r="4"
                  className={idx <= activeStep ? "fill-bronze" : "fill-fg-muted/40"}
                />
              ))}

              {/* Riding needle point */}
              <g ref={riderRef} transform="translate(70 250)">
                <circle r="12" className="fill-bronze/25" />
                <circle r="4.5" className="fill-fg" />
              </g>
            </svg>
          </div>

          {/* Milestone Step Indicators + Active Caption */}
          <div className="grid grid-cols-1 gap-6 border-t border-line pt-6 md:grid-cols-12 md:items-center">
            <div className="flex gap-2 md:col-span-5" aria-hidden="true">
              {steps.map((s, idx) => (
                <div
                  key={s.numeral}
                  className={cn(
                    "h-1 flex-1 transition-colors duration-300",
                    idx <= activeStep ? "bg-bronze" : "bg-line"
                  )}
                />
              ))}
            </div>

            <div aria-live="polite" className="md:col-span-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-bronze">
                0{activeStep + 1} / 04
              </p>
              <h3 className="mt-1 font-display text-2xl font-medium text-fg md:text-3xl">
                {currentStep.title}
              </h3>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-fg-secondary">
                {currentStep.body}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

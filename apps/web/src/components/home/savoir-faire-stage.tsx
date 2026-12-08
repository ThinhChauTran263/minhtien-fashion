"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useLocale } from "next-intl";
import { LOOKBOOK_MEDIA, MEDIA_DAYLIGHT } from "@/lib/catalog-media";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";

const LEG_PATHS = [
  "M 70 210 C 180 95, 290 95, 355 175",
  "M 355 175 C 445 265, 560 75, 650 155",
  "M 650 155 C 745 235, 845 75, 935 138",
  "M 935 138 C 1005 185, 1085 128, 1140 105",
];

const ANCHOR_NODES: ReadonlyArray<[number, number]> = [
  [70, 210],
  [355, 175],
  [650, 155],
  [935, 138],
  [1140, 105],
];

const STEP_GSM = [165, 210, 220, 240] as const;

export function SavoirFaireStage() {
  const locale = useLocale();
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [activeStep, setActiveStep] = useState(3);
  const [userPinned, setUserPinned] = useState(false);

  const stageRef = useRef<HTMLElement>(null);
  const inView = useInView(stageRef, { once: false, amount: 0.3 });

  const steps = [
    {
      numeral: "I",
      code: "01",
      title: locale === "en" ? "Fiber Selection" : "Chọn Sợi",
      gsm: STEP_GSM[0],
      body:
        locale === "en"
          ? "Extra-long staple combed cotton and European flax screened for tensile purity."
          : "Tuyển chọn sợi bông chải kỹ dài sợi & lanh châu Âu đồng đều độ mảnh.",
    },
    {
      numeral: "II",
      code: "02",
      title: locale === "en" ? "Atelier Milling" : "Dệt Vải",
      gsm: STEP_GSM[1],
      body:
        locale === "en"
          ? "Dense double-mercerized jersey and breathable honeycomb piqué weave."
          : "Dệt mật độ cao xử lý double-mercerized chống xù và giữ bề mặt mịn lì.",
    },
    {
      numeral: "III",
      code: "03",
      title: locale === "en" ? "Pattern Drafting" : "Cắt Rập",
      gsm: STEP_GSM[2],
      body:
        locale === "en"
          ? "Architectural shoulder slope and collar stand drafted on real Vietnamese proportions."
          : "Cắt rập theo tỷ lệ vai – ngực nam giới Việt giúp đứng cổ áo tự nhiên không gượng.",
    },
    {
      numeral: "IV",
      code: "04",
      title: locale === "en" ? "Couture Finishing" : "Hoàn Thiện",
      gsm: STEP_GSM[3],
      body:
        locale === "en"
          ? "Single-needle reinforced seams, horn-tone buttons, and hand-pressed steam drape."
          : "May đơn kim mật độ cao, đính khuy hoàn thiện thủ công và hấp giữ phom chuẩn mực.",
    },
  ];

  useEffect(() => {
    setMounted(true);
  }, []);

  // Gentle showcase progression when in view unless the shopper clicks a specific chapter
  useEffect(() => {
    if (!inView || userPinned || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [inView, userPinned, reducedMotion, steps.length]);

  const handleSelectStep = (idx: number) => {
    setUserPinned(true);
    setActiveStep(idx);
  };

  const isDark = mounted && theme === "dark";
  const bgImg = isDark ? LOOKBOOK_MEDIA[1].image : MEDIA_DAYLIGHT.savoirFaire;
  const currentStep = steps[activeStep] ?? steps[0];
  const riderNode = ANCHOR_NODES[activeStep + 1] ?? ANCHOR_NODES[4];

  return (
    <section
      ref={stageRef}
      aria-labelledby="savoir-faire-heading"
      className="relative overflow-hidden border-b border-line bg-elevated py-14 text-fg md:py-18"
    >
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

      <div className="container-page relative z-10 w-full space-y-6">
        {/* Header + Live GSM Readout */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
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

          <p aria-live="polite" className="font-mono text-xs uppercase tracking-[0.2em] text-fg-secondary">
            {locale === "en" ? "Weight Spec" : "Định Lượng Vải"}{" "}
            <span className="ml-2 text-2xl font-semibold tabular-nums text-fg">
              {currentStep.gsm}
            </span>{" "}
            <span className="text-bronze">GSM</span>
          </p>
        </div>

        {/* Drawn Interactive Couture Stitch Path */}
        <div className="relative w-full py-1">
          <svg
            viewBox="0 0 1200 265"
            role="img"
            aria-label={
              locale === "en"
                ? "Four stages of Minh Tiến tailoring craftsmanship"
                : "Bốn công đoạn may đo Minh Tiến"
            }
            className="h-auto max-h-[210px] w-full overflow-visible"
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
              {LEG_PATHS.map((d, i) => {
                const filled = inView && i <= activeStep;
                return (
                  <motion.path
                    key={`leg-${i}`}
                    d={d}
                    initial={false}
                    animate={{ pathLength: filled ? 1 : 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.6,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={i % 2 === 0 ? "stroke-fg" : "stroke-bronze"}
                  />
                );
              })}
            </g>

            {/* Clickable milestone anchor nodes */}
            {ANCHOR_NODES.map(([cx, cy], idx) => {
              const targetStep = Math.max(0, Math.min(steps.length - 1, idx - 1));
              const active = idx <= activeStep + 1;
              return (
                <g
                  key={idx}
                  onClick={idx > 0 ? () => handleSelectStep(targetStep) : undefined}
                  className={idx > 0 ? "cursor-pointer" : undefined}
                >
                  {idx > 0 && <circle cx={cx} cy={cy} r="18" fill="transparent" />}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={idx === activeStep + 1 ? "5.5" : "4"}
                    className={cn(
                      "transition-colors duration-300",
                      active ? "fill-bronze" : "fill-fg-muted/40"
                    )}
                  />
                </g>
              );
            })}

            {/* Riding needle point */}
            <motion.g
              initial={false}
              animate={{ x: riderNode[0], y: riderNode[1] }}
              transition={{
                duration: reducedMotion ? 0 : 0.65,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <circle r="13" className="fill-bronze/25" />
              <circle r="4.5" className="fill-fg" />
            </motion.g>
          </svg>
        </div>

        {/* 4 Interactive Milestone Chapter Cards */}
        <div
          role="tablist"
          aria-label={locale === "en" ? "Craftsmanship stages" : "Các công đoạn chế tác"}
          className="grid grid-cols-1 gap-3 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {steps.map((step, idx) => {
            const isSelected = idx === activeStep;
            return (
              <button
                key={step.numeral}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectStep(idx)}
                className={cn(
                  "group relative flex flex-col rounded-[2px] border p-4 text-left transition-[border-color,background-color] duration-200",
                  isSelected
                    ? "border-bronze bg-surface"
                    : "border-line bg-canvas/55 hover:border-line-strong hover:bg-surface/80"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
                    {step.code} · {step.numeral}
                  </span>
                  <span
                    className={cn(
                      "h-1 w-8 rounded-full transition-colors duration-300",
                      idx <= activeStep ? "bg-bronze" : "bg-line"
                    )}
                  />
                </div>
                <h3 className="mt-2 font-display text-xl font-medium text-fg">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-fg-secondary">
                  {step.body}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

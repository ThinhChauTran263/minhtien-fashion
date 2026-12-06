"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { useTheme } from "@/components/theme-provider";

export interface AuthHighlight {
  icon: ReactNode;
  text: string;
}

interface AuthSplitShellProps {
  /** Campaign image path for light mode (`/media/hero-light-desktop.png` etc.) */
  lightMediaSrc: string;
  /** Campaign image path for dark mode (`/media/hero-desktop.png` etc.) */
  darkMediaSrc: string;
  mediaAlt: string;
  overline: string;
  title: ReactNode;
  description: string;
  highlights: AuthHighlight[];
  children: ReactNode;
}

/**
 * Split-screen Parisian Haute Couture Maison Auth Studio shell:
 * dual-theme architectural campaign pane on `lg+` paired with a razor-sharp `rounded-[2px]` form card.
 */
export function AuthSplitShell({
  lightMediaSrc,
  darkMediaSrc,
  mediaAlt,
  overline,
  title,
  description,
  highlights,
  children,
}: AuthSplitShellProps) {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeMediaSrc =
    mounted && theme === "dark" ? darkMediaSrc : lightMediaSrc;

  return (
    <section className="relative min-h-[calc(100svh-5rem)] bg-canvas py-10 md:py-16">
      <div className="container-page relative grid grid-cols-1 items-stretch gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
        {/* Left Atmospheric Parisian Campaign Pane */}
        <Reveal direction="left" className="hidden lg:block">
          <div className="relative flex h-full min-h-[640px] flex-col justify-between overflow-hidden rounded-[2px] border border-line bg-elevated p-10 text-fg">
            <Image
              src={activeMediaSrc}
              alt={mediaAlt}
              fill
              priority
              sizes="(min-width: 1024px) 52vw, 100vw"
              className="object-cover object-center opacity-85"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-canvas/95 via-canvas/55 to-canvas/20"
            />

            <div className="relative z-10 flex items-center justify-between">
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center font-display text-xl font-medium uppercase tracking-[0.26em] text-fg"
              >
                MINH TIẾN
              </Link>
              <span className="rounded-[2px] border border-line-strong bg-surface/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-bronze backdrop-blur-md">
                Maison Parisienne
              </span>
            </div>

            <div className="relative z-10 mt-auto">
              <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-bronze">
                <span className="inline-block h-px w-8 bg-bronze" aria-hidden="true" />
                {overline}
              </p>
              <h2 className="mt-4 font-display text-4xl font-medium leading-[1.04] text-fg xl:text-5xl">
                {title}
              </h2>
              <p className="mt-4 max-w-md text-body-md leading-7 text-fg-secondary">
                {description}
              </p>

              <dl className="mt-8 space-y-3 border-t border-line pt-6 text-sm">
                {highlights.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-line-strong bg-surface/80 text-bronze backdrop-blur-sm">
                      {item.icon}
                    </span>
                    <dd className="text-fg-secondary">{item.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Reveal>

        {/* Right Maison Surface Form Card */}
        <Reveal direction="up" delay={0.05} className="flex items-center">
          <div className="mx-auto w-full max-w-md rounded-[2px] border border-line bg-surface p-6 sm:p-8 lg:p-10">
            {children}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

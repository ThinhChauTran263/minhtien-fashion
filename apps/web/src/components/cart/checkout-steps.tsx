"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface CheckoutStepsProps {
  current: 1 | 2 | 3;
}

const STEP_LINKS = ["/gio-hang", "/thanh-toan", "/thanh-toan/ket-qua"] as const;

export function CheckoutSteps({ current }: CheckoutStepsProps) {
  const t = useTranslations("checkout");
  const labels = [t("steps.cart"), t("steps.checkout"), t("steps.done")];

  return (
    <nav aria-label={t("title")} className="w-full">
      <ol className="flex items-center gap-2 sm:gap-4">
        {labels.map((label, index) => {
          const step = (index + 1) as 1 | 2 | 3;
          const isDone = step < current;
          const isCurrent = step === current;

          const inner = (
            <>
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-xs font-medium tabular-nums transition-colors duration-200",
                  isCurrent && "bg-cta text-cta-fg ring-4 ring-bronze/15",
                  isDone && "border border-bronze/45 bg-bronze/10 text-bronze",
                  !isCurrent &&
                    !isDone &&
                    "border border-line bg-surface text-fg-muted"
                )}
              >
                {isDone ? (
                  <Check className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                ) : (
                  `0${step}`
                )}
              </span>
              <span
                className={cn(
                  "truncate text-xs uppercase tracking-[0.14em] sm:text-xs",
                  isCurrent
                    ? "font-semibold text-fg"
                    : isDone
                      ? "font-medium text-fg-secondary"
                      : "text-fg-muted"
                )}
              >
                {label}
              </span>
            </>
          );

          return (
            <li
              key={label}
              className={cn(
                "flex min-w-0 items-center gap-2 sm:gap-3",
                index < labels.length - 1 && "flex-1"
              )}
            >
              {isDone ? (
                <Link
                  href={STEP_LINKS[index]}
                  className="inline-flex min-h-[44px] min-w-0 items-center gap-2 rounded-[2px] pr-2 transition-opacity [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-80 sm:gap-2.5"
                >
                  {inner}
                </Link>
              ) : (
                <span
                  className="inline-flex min-h-[44px] min-w-0 items-center gap-2 sm:gap-2.5"
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {inner}
                </span>
              )}

              {index < labels.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "mx-1 h-px min-w-[1rem] flex-1 transition-colors sm:mx-2",
                    step < current ? "bg-bronze/60" : "bg-line"
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

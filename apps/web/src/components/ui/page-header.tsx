import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";

interface PageHeaderProps {
  overline?: string;
  title: string;
  description?: string;
  /** Optional action / meta rendered to the right on desktop. */
  action?: ReactNode;
  /** Compact spacing for utility pages (account children, etc). */
  compact?: boolean;
}

/**
 * Editorial page header: Vermilion mono overline + Cormorant Garamond display title.
 */
export function PageHeader({
  overline,
  title,
  description,
  action,
  compact,
}: PageHeaderProps) {
  return (
    <header
      className={
        compact
          ? "border-b border-line pb-6"
          : "border-b border-line pb-8 md:pb-10"
      }
    >
      {overline && (
        <Reveal direction="up" delay={0.02}>
          <p className="flex items-center gap-3 font-mono text-overline uppercase text-bronze">
            <span className="inline-block h-px w-10 bg-bronze/70" aria-hidden="true" />
            {overline}
          </p>
        </Reveal>
      )}
      <Reveal direction="up" delay={0.06}>
        <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-fg md:text-4xl lg:text-5xl">
            {title}
          </h1>
          {action ? <div className="md:pb-1">{action}</div> : null}
        </div>
      </Reveal>
      {description && (
        <Reveal direction="up" delay={0.1}>
          <p className="mt-3 max-w-2xl text-body-md leading-7 text-fg-secondary">
            {description}
          </p>
        </Reveal>
      )}
    </header>
  );
}

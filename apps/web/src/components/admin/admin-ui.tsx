"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminPageHeader({
  overline,
  title,
  subtitle,
  actions,
}: {
  overline?: string;
  title: ReactNode;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {overline && (
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-bronze">
            {overline}
          </p>
        )}
        <h1 className="mt-1 font-display text-2xl font-medium text-fg sm:text-3xl">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-fg-secondary">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export type PillTone = "emerald" | "amber" | "rose" | "ice" | "champagne" | "muted";

const TONE_CLASSES: Record<PillTone, string> = {
  emerald: "border-success/35 bg-success-light text-success",
  amber: "border-warning/35 bg-warning-light text-warning",
  rose: "border-error/35 bg-error-light text-error",
  ice: "border-line-strong bg-elevated text-fg",
  champagne: "border-bronze/40 bg-bronze/10 text-bronze",
  muted: "border-line bg-elevated text-fg-secondary",
};

export function StatusPill({
  tone = "muted",
  children,
  className,
}: {
  tone?: PillTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex whitespace-nowrap items-center rounded-[2px] border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em]",
        TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function orderStatusTone(status: string): PillTone {
  switch (status) {
    case "PENDING":
      return "amber";
    case "CONFIRMED":
    case "PROCESSING":
      return "ice";
    case "SHIPPING":
      return "champagne";
    case "DELIVERED":
      return "emerald";
    case "CANCELLED":
    case "RETURNED":
      return "rose";
    default:
      return "muted";
  }
}

export function AdminModal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = "max-w-lg",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-canvas/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "relative flex max-h-[88vh] w-full flex-col overflow-hidden rounded-[2px] border border-line-strong bg-surface text-fg shadow-elevated",
          maxWidth
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line bg-elevated px-6 py-4">
          <div className="min-w-0">
            <h3 className="truncate font-display text-xl font-medium text-fg">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-fg-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] text-fg-secondary transition-colors hover:bg-tint hover:text-fg"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

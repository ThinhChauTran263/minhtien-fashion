import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string;
  tone?: "champagne" | "ice" | "emerald" | "amber";
  className?: string;
}

const ICON_TONE: Record<NonNullable<StatCardProps["tone"]>, string> = {
  champagne: "border-bronze/35 bg-bronze/10 text-bronze",
  ice: "border-line-strong bg-elevated text-fg",
  emerald: "border-success/35 bg-success-light text-success",
  amber: "border-warning/35 bg-warning-light text-warning",
};

export function StatCard({
  title,
  value,
  icon: Icon,
  hint,
  tone = "champagne",
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-[2px] border border-line bg-surface p-5 transition-colors hover:border-line-strong",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-muted">
            {title}
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-fg sm:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-fg-secondary">{hint}</p>}
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border",
            ICON_TONE[tone]
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

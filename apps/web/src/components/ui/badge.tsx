import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-[2px] px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em]",
  {
    variants: {
      variant: {
        default: "border border-line bg-elevated text-fg-secondary",
        accent: "border border-bronze/40 bg-bronze/10 text-bronze",
        bronze: "border border-bronze/40 bg-bronze/10 text-bronze",
        champagne: "bg-cta text-cta-fg font-semibold",
        vermilion: "bg-cta text-cta-fg font-semibold",
        ice: "border border-line-strong bg-elevated text-fg-secondary",
        success: "border border-success/30 bg-success-light text-success",
        error: "border border-error/30 bg-error-light text-error",
        warning: "border border-warning/30 bg-warning-light text-warning",
        outline: "border border-line-strong text-fg-secondary",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ variant, className, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props}>
      {children}
    </span>
  );
}

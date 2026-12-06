import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Spinner } from "./spinner";

const buttonVariants = cva(
  "inline-flex items-center justify-center font-medium uppercase tracking-[0.14em] select-none touch-manipulation active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze focus-visible:ring-offset-2 focus-visible:ring-offset-canvas transition-[transform,background-color,border-color,color,opacity] duration-150 ease-out-ui",
  {
    variants: {
      variant: {
        primary:
          "border border-cta bg-cta text-cta-fg [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-86",
        secondary:
          "border border-line-strong bg-transparent text-fg [@media(hover:hover)_and_(pointer:fine)]:hover:bg-cta [@media(hover:hover)_and_(pointer:fine)]:hover:border-cta [@media(hover:hover)_and_(pointer:fine)]:hover:text-cta-fg",
        glass:
          "liquid-glass rounded-[2px] text-fg [@media(hover:hover)_and_(pointer:fine)]:hover:border-line-strong",
        ghost:
          "text-fg-secondary [@media(hover:hover)_and_(pointer:fine)]:hover:bg-tint [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg",
        accent:
          "border border-bronze bg-bronze text-on-accent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-bronze-bright",
        destructive:
          "border border-error bg-error text-on-accent [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-90",
        link: "min-h-[44px] p-0 text-fg underline-offset-4 [@media(hover:hover)_and_(pointer:fine)]:hover:text-bronze [@media(hover:hover)_and_(pointer:fine)]:hover:underline",
      },
      size: {
        sm: "min-h-[44px] md:min-h-[38px] gap-1.5 rounded-[2px] px-4 py-2 text-[11px]",
        md: "min-h-[44px] gap-2 rounded-[2px] px-6 py-2.5 text-xs",
        lg: "min-h-[48px] gap-2.5 rounded-[2px] px-8 py-3.5 text-xs",
        icon: "min-h-[44px] min-w-[44px] rounded-[2px] p-2.5",
      },
      fullWidth: { true: "w-full" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, fullWidth, loading, children, disabled, type = "button", ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, fullWidth, className }))}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Spinner size={size === "sm" ? 14 : 16} />}
      {children}
    </button>
  );
});

export { buttonVariants };

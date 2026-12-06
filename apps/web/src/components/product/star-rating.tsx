"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  size?: "sm" | "md" | "lg";
  readonly?: boolean;
  className?: string;
}

const sizeMap = {
  sm: "h-3.5 w-3.5",
  md: "h-5 w-5",
  lg: "h-7 w-7",
};

export function StarRating({
  value,
  onChange,
  size = "md",
  readonly = false,
  className,
}: StarRatingProps) {
  const interactive = Boolean(onChange) && !readonly;
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className={cn("inline-flex items-center gap-0.5", className)}>
      {stars.map((star) => {
        const filled = star <= value;
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange?.(star)}
            aria-label={`${star} sao`}
            className={cn(
              interactive
                ? "flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[2px] transition-transform duration-150 hover:scale-110"
                : "cursor-default"
            )}
          >
            <Star
              className={cn(
                sizeMap[size],
                "transition-colors",
                filled
                  ? "fill-bronze text-bronze"
                  : "fill-none text-fg-muted/40"
              )}
            />
          </button>
        );
      })}
    </div>
  );
}

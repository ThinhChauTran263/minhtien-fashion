"use client";

import { useEffect, useRef } from "react";
import { fitText } from "@/lib/scroll-engine";
import { cn } from "@/lib/utils";

/**
 * Edge-to-edge display wordmark measured strictly via DOM `offsetWidth` (`fitText`).
 */
export function FooterWordmark({ text = "MINH TIẾN" }: { text?: string }) {
  const elRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    return fitText(elRef.current);
  }, [text]);

  return (
    <div
      aria-hidden="true"
      className="relative mt-12 w-full select-none overflow-hidden border-t border-line pt-8 text-center"
    >
      <span
        ref={elRef}
        className={cn(
          "inline-block whitespace-nowrap font-display font-medium uppercase leading-[0.82] tracking-[0.06em] text-fg/[0.08]"
        )}
        style={{ fontSize: "100px", marginRight: "-0.06em" }}
      >
        {text}
      </span>
    </div>
  );
}

"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { scrollToTarget, startScroll } from "@/lib/scroll-engine";

interface ScrollContextValue {
  scrollTo: (target: string | number) => void;
}

const ScrollContext = createContext<ScrollContextValue>({
  scrollTo: scrollToTarget,
});

export function useLenis() {
  return useContext(ScrollContext);
}

/**
 * Starts the single Scrolltide `startScroll()` rAF + Lenis (`lerp: 0.09`) loop once
 * on storefront routes. Automatically skipped on `/admin/*` routes.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return;
    return startScroll();
  }, [isAdmin]);

  return (
    <ScrollContext.Provider value={{ scrollTo: scrollToTarget }}>
      {children}
    </ScrollContext.Provider>
  );
}

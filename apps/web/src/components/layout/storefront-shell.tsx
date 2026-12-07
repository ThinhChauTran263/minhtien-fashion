"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/header";
import { MaisonCurtainEntrance } from "@/components/home/maison-curtain-entrance";
import { SeasonalAmbientLayer } from "@/components/motion/seasonal-ambient-layer";
import { CampaignTransitionOverlay } from "@/components/motion/campaign-transition-overlay";
import { Footer } from "@/components/layout/footer";
import { BottomNav } from "@/components/layout/bottom-nav";
import { CompareBar } from "@/components/compare/compare-bar";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { CommandPalette } from "@/components/layout/command-palette";
import { SmoothScrollProvider } from "@/components/motion/smooth-scroll-provider";
import { PageTransition } from "@/components/page-transition";
import { cn } from "@/lib/utils";

/**
 * Storefront chrome wrapper that hides storefront Header, Footer, BottomNav,
 * CompareBar, CartDrawer, and CommandPalette on `/admin/*` routes.
 */
export function StorefrontShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");
  const isHome = pathname === "/";

  if (isAdmin) {
    return (
      <main className="min-h-screen bg-canvas text-fg">
        {children}
      </main>
    );
  }

  return (
    <SmoothScrollProvider>
      {isHome && <MaisonCurtainEntrance />}
      <CampaignTransitionOverlay />
      <SeasonalAmbientLayer />
      <Header />
      <main
        data-glisse-backdrop=""
        className={cn(
          "relative z-0 min-h-screen pb-mobile-nav md:pb-0",
          isHome ? "pt-0" : "pt-20 md:pt-24"
        )}
      >
        <PageTransition>{children}</PageTransition>
      </main>
      <CompareBar />
      <Footer />
      <BottomNav />
      <CartDrawer />
      <CommandPalette />
    </SmoothScrollProvider>
  );
}

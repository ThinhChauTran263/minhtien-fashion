"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronRight, Menu, Search, ShoppingBag, User } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { CampaignRibbon } from "@/components/layout/campaign-ribbon";
import { useCampaign } from "@/components/campaign-provider";
import { useTheme } from "@/components/theme-provider";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const atelierChapters = [
  { href: "/ao-co-co", key: "collared" },
  { href: "/ao-co-tron", key: "roundneck" },
  { href: "/products", key: "allProducts" },
  { href: "/dat-may", key: "tailoring" },
  { href: "/size-guide", key: "sizeGuide" },
  { href: "/blog", key: "blog" },
] as const;

const topLinks = [
  { href: "/ao-co-co", key: "collared" },
  { href: "/ao-co-tron", key: "roundneck" },
  { href: "/products", key: "allProducts" },
] as const;

const rightLinks = [
  { href: "/dat-may", key: "tailoring" },
  { href: "/size-guide", key: "sizeGuide" },
  { href: "/blog", key: "blog" },
] as const;

function useScrollMetrics(
  progressBarRef: RefObject<HTMLDivElement | null>,
  enterThreshold = 24,
  exitThreshold = 10
) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let rafId: number | null = null;
    let cachedMaxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );

    const refreshMaxScroll = () => {
      cachedMaxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    const measure = () => {
      rafId = null;
      const y = window.scrollY;
      // Hysteresis eliminates flicker when hovering near the threshold
      setScrolled((prev) => (prev ? y > exitThreshold : y > enterThreshold));
      // Direct GPU transform update — ZERO React re-renders while scrolling!
      const bar = progressBarRef.current;
      if (bar) {
        const p = Math.min(1, Math.max(0, y / cachedMaxScroll));
        bar.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    };
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(measure);
    };
    const onResize = () => {
      refreshMaxScroll();
      onScroll();
    };

    measure();
    const ro = new ResizeObserver(refreshMaxScroll);
    ro.observe(document.documentElement);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [progressBarRef, enterThreshold, exitThreshold]);

  return scrolled;
}

export function Header() {
  const t = useTranslations("nav");
  const tf = useTranslations("footer");
  const tc = useTranslations("chrome");
  const tCombo = useTranslations("combo");
  const tGift = useTranslations("giftCard");
  const locale = useLocale();
  const pathname = usePathname() || "/";
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrolled = useScrollMetrics(progressBarRef);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [ribbonDismissed, setRibbonDismissed] = useState(false);
  const [mounted, setMounted] = useState(false);

  const cartCount = useCartStore((s) => s.getCount());
  const { isAuthenticated, user } = useAuthStore();
  const openCartDrawer = useUiStore((s) => s.openCartDrawer);
  const setCommandPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  const isHome = pathname === "/";
  const campaign = useCampaign();
  const { theme } = useTheme();
  const isDarkTheme = mounted && theme === "dark";
  const darkCampaignHeroes = new Set([
    "christmas",
    "tet",
    "reunification",
    "valentine",
    "black-friday",
    "autumn",
    "winter",
  ]);
  const isDarkHeroBackdrop =
    campaign.themeKey === "classic"
      ? isDarkTheme
      : darkCampaignHeroes.has(campaign.themeKey);
  const isTransparentHeroHeader = isHome && !scrolled;
  const heroOverlayTone = isTransparentHeroHeader
    ? isDarkHeroBackdrop
      ? "dark"
      : "light"
    : undefined;

  const showSolidBackdrop = scrolled || !isHome;

  return (
    <>
      <header
        data-maison-header=""
        data-hero-overlay={heroOverlayTone}
        data-scrolled={scrolled ? "true" : "false"}
        className="fixed inset-x-0 top-0 z-[100] isolate"
      >
        {/* GPU-composited frosted glass backdrop — fades smoothly via pure opacity (zero backdrop-filter pop) */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 -z-10 border-b border-line bg-canvas/95 shadow-[0_8px_30px_rgba(0,0,0,0.06)] backdrop-blur-xl will-change-[opacity]",
            "transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            showSolidBackdrop ? "opacity-100" : "opacity-0"
          )}
        />

        {/* Subtle dark-hero top gradient veil at scrollY=0 that crossfades gently out as solid backdrop enters */}
        {isHome && isDarkHeroBackdrop && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 -z-20 bg-gradient-to-b from-black/45 via-black/20 to-transparent will-change-[opacity]",
              "transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              scrolled ? "opacity-0" : "opacity-100"
            )}
          />
        )}

        {/* Smooth CSS Grid collapse/expand for Top Campaign Ribbon (eliminates sudden 36px vertical snap) */}
        {!ribbonDismissed && (
          <div
            aria-hidden={scrolled}
            className={cn(
              "grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              scrolled
                ? "pointer-events-none grid-rows-[0fr] opacity-0"
                : "grid-rows-[1fr] opacity-100"
            )}
          >
            <div className="overflow-hidden">
              <CampaignRibbon onDismiss={() => setRibbonDismissed(true)} />
            </div>
          </div>
        )}
        <div className="mx-auto grid h-16 max-w-wide grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1 px-2 sm:gap-2 sm:px-6 md:h-20">
          {/* Left column: Atelier Menu + Search + subtle XL category links */}
          <div className="flex min-w-0 items-center gap-0.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={tc("openMenu")}
              aria-expanded={drawerOpen}
              className="inline-flex min-h-[44px] min-w-[38px] shrink-0 items-center justify-center gap-2 rounded-[2px] px-1.5 text-fg transition-[color,opacity,transform] duration-150 ease-out-ui active:scale-95 sm:min-w-[44px] sm:px-2 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-65"
            >
              <Menu className="h-[18px] w-[18px] stroke-[1.6]" aria-hidden="true" />
              <span className="hidden font-mono text-[11px] uppercase tracking-[0.18em] md:inline xl:hidden 2xl:inline">
                {locale === "en" ? "Menu" : "Danh mục"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label={t("search")}
              title={t("search")}
              className="inline-flex min-h-[44px] min-w-[38px] shrink-0 items-center justify-center rounded-[2px] text-fg transition-[color,opacity,transform] duration-150 ease-out-ui active:scale-95 sm:min-w-[44px] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-65"
            >
              <Search className="h-[18px] w-[18px] stroke-[1.6]" aria-hidden="true" />
            </button>

            <nav
              className="hidden items-center gap-0.5 pl-1 xl:flex 2xl:gap-1 2xl:pl-2"
              aria-label={tc("mainNav")}
            >
              {topLinks.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href === "/products" && pathname.startsWith("/products/"));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap px-2 text-[10.5px] font-medium uppercase tracking-[0.11em] transition-colors duration-150 2xl:px-2.5 2xl:text-[11px] 2xl:tracking-[0.14em]",
                      active
                        ? "text-fg underline decoration-bronze underline-offset-[6px]"
                        : "text-fg-secondary [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                    )}
                  >
                    {t(item.key)}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Dead-Center Iconic Parisian Maison Wordmark */}
          <Link
            href="/"
            className="flex min-h-[44px] shrink-0 items-center justify-center px-1 sm:px-2"
            aria-label="Minh Tiến Fashion home"
          >
            <span className="mr-[-0.18em] whitespace-nowrap font-display text-base font-medium uppercase tracking-[0.18em] text-fg transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:mr-[-0.28em] sm:text-xl sm:tracking-[0.28em] md:mr-[-0.3em] md:text-[26px] md:tracking-[0.3em]">
              MINH&nbsp;TIẾN
            </span>
          </Link>

          {/* Right column: Balanced Desktop Links (xl+) + ThemeToggle + Language + Account + Bag */}
          <div className="flex min-w-0 items-center justify-end gap-0 sm:gap-1.5">
            <nav
              className="hidden items-center gap-0.5 pr-1 xl:flex 2xl:gap-1 2xl:pr-2"
              aria-label={locale === "en" ? "Atelier & journal" : "Dịch vụ & tạp chí"}
            >
              {rightLinks.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href === "/blog" && pathname.startsWith("/blog/"));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap px-2 text-[10.5px] font-medium uppercase tracking-[0.11em] transition-colors duration-150 2xl:px-2.5 2xl:text-[11px] 2xl:tracking-[0.14em]",
                      active
                        ? "text-fg underline decoration-bronze underline-offset-[6px]"
                        : "text-fg-secondary [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                    )}
                  >
                    {t(item.key)}
                  </Link>
                );
              })}
            </nav>

            <ThemeToggle />

            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>

            {mounted && isAuthenticated ? (
              <Link
                href="/account"
                title={user?.name || t("account")}
                aria-label={t("account")}
                className="relative flex min-h-[44px] min-w-[36px] shrink-0 items-center justify-center rounded-[2px] text-fg transition-[opacity,transform] duration-150 ease-out-ui active:scale-95 sm:min-w-[44px] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-65"
              >
                {user?.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element -- external avatar thumbnail
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-6 w-6 rounded-full border border-line-strong object-cover"
                  />
                ) : (
                  <User className="h-[18px] w-[18px] stroke-[1.6]" aria-hidden="true" />
                )}
                <span
                  aria-hidden="true"
                  className="absolute right-1.5 top-2.5 h-1.5 w-1.5 rounded-full bg-bronze sm:right-2"
                />
              </Link>
            ) : (
              <Link
                href="/login"
                title={t("login")}
                aria-label={t("login")}
                className="flex min-h-[44px] min-w-[36px] shrink-0 items-center justify-center rounded-[2px] text-fg transition-[opacity,transform] duration-150 ease-out-ui active:scale-95 sm:min-w-[44px] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-65"
              >
                <User className="h-[18px] w-[18px] stroke-[1.6]" aria-hidden="true" />
              </Link>
            )}

            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={t("cart")}
              className="relative flex min-h-[44px] min-w-[36px] shrink-0 items-center justify-center rounded-[2px] text-fg transition-[opacity,transform] duration-150 ease-out-ui active:scale-95 sm:min-w-[44px] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-65"
            >
              <ShoppingBag className="h-[18px] w-[18px] stroke-[1.6]" aria-hidden="true" />
              {mounted && cartCount > 0 && (
                <span
                  className={cn(
                    "absolute right-0.5 top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full px-1 font-mono text-[10px] font-semibold tabular-nums",
                    heroOverlayTone === "dark"
                      ? "bg-[#FAF6EC] text-[#0A0A0B]"
                      : heroOverlayTone === "light"
                        ? "bg-[#0A0A0B] text-[#FFFFFF]"
                        : "bg-cta text-cta-fg"
                  )}
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Whisper-thin bronze reading progress hairline (visible once scrolled) */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] overflow-hidden transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            scrolled ? "opacity-100" : "opacity-0"
          )}
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-bronze/80 will-change-transform"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </header>

      {/* Full-height Parisian Atelier Drawer */}
      <Sheet
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        side="left"
        title="MINH TIẾN"
        description={tc("tagline")}
        closeLabel={tc("closeMenu")}
      >
        <div className="flex min-h-full flex-col justify-between p-6">
          <div className="space-y-6">
            <nav aria-label={tc("mainNav")} className="divide-y divide-line">
              {atelierChapters.map((item, index) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      "group flex min-h-[52px] items-center justify-between py-3 transition-colors duration-150",
                      active
                        ? "text-fg"
                        : "text-fg-secondary [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                    )}
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-mono text-[11px] tabular-nums text-bronze">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="font-display text-2xl font-medium tracking-wide">
                        {t(item.key)}
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 text-fg-muted transition-transform group-hover:translate-x-1" />
                  </Link>
                );
              })}
            </nav>

            <div className="space-y-1 border-t border-line pt-4">
              <Link
                href="/flash-sale"
                onClick={() => setDrawerOpen(false)}
                className="flex min-h-[44px] items-center justify-between font-mono text-xs uppercase tracking-[0.16em] text-fg-secondary transition-colors hover:text-fg"
              >
                <span>{tf("flashSale")}</span>
                <ChevronRight className="h-3.5 w-3.5 text-fg-muted" />
              </Link>
              <Link
                href="/combo"
                onClick={() => setDrawerOpen(false)}
                className="flex min-h-[44px] items-center justify-between font-mono text-xs uppercase tracking-[0.16em] text-fg-secondary transition-colors hover:text-fg"
              >
                <span>{tCombo("title")}</span>
                <ChevronRight className="h-3.5 w-3.5 text-fg-muted" />
              </Link>
              <Link
                href="/the-qua-tang"
                onClick={() => setDrawerOpen(false)}
                className="flex min-h-[44px] items-center justify-between font-mono text-xs uppercase tracking-[0.16em] text-fg-secondary transition-colors hover:text-fg"
              >
                <span>{tGift("pageTitle")}</span>
                <ChevronRight className="h-3.5 w-3.5 text-fg-muted" />
              </Link>
            </div>
          </div>

          <div className="mt-8 border-t border-line pt-5">
            <div className="mb-3 flex items-center justify-end sm:hidden">
              <div className="rounded-[2px] border border-line">
                <LanguageSwitcher />
              </div>
            </div>

            {!mounted || !isAuthenticated ? (
              <Link
                href="/login"
                onClick={() => setDrawerOpen(false)}
                className="btn-primary w-full gap-2"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span>{t("login")}</span>
              </Link>
            ) : (
              <Link
                href="/account"
                onClick={() => setDrawerOpen(false)}
                className="btn-secondary w-full gap-2"
              >
                <User className="h-4 w-4 text-bronze" aria-hidden="true" />
                <span>{t("account")}</span>
              </Link>
            )}
            <p className="pt-1 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              {tc("drawerHint")}
            </p>
          </div>
        </div>
      </Sheet>
    </>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronRight, Menu, Search, ShoppingBag, User } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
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

function useScrolled(threshold = 16) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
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
  const scrolled = useScrolled();
  const [drawerOpen, setDrawerOpen] = useState(false);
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

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[100] transition-[background-color,border-color,backdrop-filter] duration-300 ease-out-ui",
          scrolled
            ? "border-b border-line bg-canvas/95 backdrop-blur-xl"
            : isHome
              ? "border-b border-transparent bg-transparent"
              : "border-b border-line/60 bg-canvas/90 backdrop-blur-lg"
        )}
      >
        <div className="mx-auto grid h-16 max-w-wide grid-cols-[1fr_auto_1fr] items-center gap-1.5 px-2.5 sm:gap-2 sm:px-6 md:h-20">
          {/* Left column: Atelier Menu + Search + subtle XL category links */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={tc("openMenu")}
              aria-expanded={drawerOpen}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-2 rounded-[2px] px-2 text-fg transition-[color,opacity,transform] duration-150 ease-out-ui active:scale-95 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-65"
            >
              <Menu className="h-[18px] w-[18px] stroke-[1.6]" aria-hidden="true" />
              <span className="hidden font-mono text-[11px] uppercase tracking-[0.18em] md:inline">
                {locale === "en" ? "Menu" : "Danh mục"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label={t("search")}
              title={t("search")}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] text-fg transition-[color,opacity,transform] duration-150 ease-out-ui active:scale-95 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-65"
            >
              <Search className="h-[18px] w-[18px] stroke-[1.6]" aria-hidden="true" />
            </button>

            <nav
              className="hidden items-center gap-1 pl-2 xl:flex"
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
                      "inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap px-2.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-150",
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
            <span className="mr-[-0.18em] whitespace-nowrap font-display text-base font-medium uppercase tracking-[0.18em] text-fg sm:mr-[-0.28em] sm:text-xl sm:tracking-[0.28em] md:mr-[-0.3em] md:text-[26px] md:tracking-[0.3em]">
              MINH&nbsp;TIẾN
            </span>
          </Link>

          {/* Right column: ThemeToggle + Language (sm+) + Account (sm+) + Bag */}
          <div className="flex items-center justify-end gap-0.5 sm:gap-1.5">
            <ThemeToggle />

            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>

            {mounted && isAuthenticated ? (
              <Link
                href="/account"
                title={user?.name || t("account")}
                aria-label={t("account")}
                className="relative flex min-h-[44px] min-w-[40px] shrink-0 items-center justify-center rounded-[2px] text-fg transition-[opacity,transform] duration-150 ease-out-ui active:scale-95 sm:min-w-[44px] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-65"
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
                  className="absolute right-2 top-2.5 h-1.5 w-1.5 rounded-full bg-bronze"
                />
              </Link>
            ) : (
              <Link
                href="/login"
                title={t("login")}
                aria-label={t("login")}
                className="flex min-h-[44px] min-w-[40px] shrink-0 items-center justify-center rounded-[2px] text-fg transition-[opacity,transform] duration-150 ease-out-ui active:scale-95 sm:min-w-[44px] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-65"
              >
                <User className="h-[18px] w-[18px] stroke-[1.6]" aria-hidden="true" />
              </Link>
            )}

            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={t("cart")}
              className="relative flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] text-fg transition-[opacity,transform] duration-150 ease-out-ui active:scale-95 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-65"
            >
              <ShoppingBag className="h-[18px] w-[18px] stroke-[1.6]" aria-hidden="true" />
              {mounted && cartCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-cta px-1 font-mono text-[10px] font-semibold tabular-nums text-cta-fg">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>
          </div>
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

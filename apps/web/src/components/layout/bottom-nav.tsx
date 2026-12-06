"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Home, Grid, ShoppingBag, User } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/", key: "home", icon: Home, match: (p: string) => p === "/" },
  {
    href: "/products",
    key: "categories",
    icon: Grid,
    match: (p: string) =>
      p.startsWith("/products") || p.startsWith("/ao-co") || p.startsWith("/san-pham"),
  },
  {
    href: "/cart",
    key: "cart",
    icon: ShoppingBag,
    match: (p: string) => p.startsWith("/cart") || p.startsWith("/gio-hang"),
  },
  {
    href: "/account",
    key: "account",
    icon: User,
    match: (p: string) =>
      p.startsWith("/account") || p.startsWith("/login") || p.startsWith("/dang-nhap"),
  },
] as const;

/**
 * Minimalist Maison bottom bar (`md:hidden`) with razor hairline border,
 * compact scroll behavior, and >=44px touch targets.
 */
export function BottomNav() {
  const t = useTranslations("bottomNav");
  const pathname = usePathname() || "/";
  const itemCount = useCartStore((s) => s.items?.reduce((n, i) => n + i.quantity, 0) ?? 0);
  const [mounted, setMounted] = useState(false);
  const [compact, setCompact] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const current = window.scrollY;
      const delta = current - lastScrollY.current;
      if (current < 24) {
        setCompact(false);
      } else if (delta > 8) {
        setCompact(true);
      } else if (delta < -8) {
        setCompact(false);
      }
      lastScrollY.current = current;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname.startsWith("/admin")) return null;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-4 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.match(pathname);
          const isCart = tab.href === "/cart";
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-[52px] min-w-[44px] flex-col items-center justify-center px-1 transition-[color,padding,transform] duration-150 ease-out-ui active:scale-95",
                  compact ? "py-1.5" : "py-2",
                  active ? "text-fg" : "text-fg-muted"
                )}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 top-0 h-[2px] bg-fg"
                  />
                )}
                <span className="relative">
                  <Icon
                    className={cn(
                      "transition-transform duration-150",
                      active ? "h-[19px] w-[19px] stroke-[2]" : "h-[18px] w-[18px] stroke-[1.5]"
                    )}
                  />
                  {isCart && mounted && itemCount > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-cta px-1 font-mono text-[9px] font-semibold tabular-nums text-cta-fg">
                      {itemCount > 99 ? "99+" : itemCount}
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    "mt-1 truncate text-[10px] uppercase tracking-[0.12em] transition-[opacity,max-height] duration-200",
                    compact ? "max-h-0 overflow-hidden opacity-0" : "max-h-4 opacity-100",
                    active && "font-semibold"
                  )}
                >
                  {t(tab.key)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CreditCard,
  Gift,
  Heart,
  Home,
  KeyRound,
  LogOut,
  MapPin,
  Package,
  RotateCcw,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { loyaltyApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { AccountBlocked } from "@/components/auth/account-blocked";
import { TiltCard } from "@/components/motion/tilt-card";
import { Spinner } from "@/components/ui";

type TierId = "bronze" | "silver" | "gold" | "platinum";

function resolveMemberTier(points: number): {
  id: TierId;
  surface: string;
  border: string;
  badge: string;
} {
  if (points >= 50_000) {
    return {
      id: "platinum",
      surface: "bg-gradient-to-br from-elevated via-surface to-subtle",
      border: "border-line-strong",
      badge: "border-line-strong bg-tint text-fg",
    };
  }
  if (points >= 20_000) {
    return {
      id: "gold",
      surface: "bg-gradient-to-br from-elevated via-surface to-subtle",
      border: "border-bronze/50",
      badge: "border-bronze/40 bg-bronze/10 text-bronze",
    };
  }
  if (points >= 5_000) {
    return {
      id: "silver",
      surface: "bg-gradient-to-br from-surface via-elevated to-surface",
      border: "border-line-strong",
      badge: "border-line-strong bg-elevated text-fg-secondary",
    };
  }
  return {
    id: "bronze",
    surface: "bg-gradient-to-br from-surface via-elevated to-subtle",
    border: "border-bronze/35",
    badge: "border-bronze/35 bg-bronze/10 text-bronze",
  };
}

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const t = useTranslations("account");
  const tNav = useTranslations("bottomNav");
  const pathname = usePathname();
  const router = useRouter();
  const { hydrate, isAuthenticated, isHydrated, blockedReason, logout, user } = useAuthStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (isHydrated && !isAuthenticated && !blockedReason) {
      router.replace("/dang-nhap?next=" + encodeURIComponent(pathname || "/account"));
    }
  }, [isAuthenticated, isHydrated, blockedReason, pathname, router]);

  const { data: loyaltyData } = useQuery({
    queryKey: ["account", "layout-loyalty"],
    queryFn: async () => {
      const { data } = await loyaltyApi.getBalance();
      return data.data as { points: number; discountValue: number };
    },
    enabled: isHydrated && isAuthenticated,
    staleTime: 60_000,
  });

  const points = loyaltyData?.points ?? 0;
  const tier = useMemo(() => resolveMemberTier(points), [points]);

  if (!isHydrated || !isAuthenticated) {
    if (isHydrated && blockedReason) {
      return <AccountBlocked email={user?.email} reason={blockedReason} />;
    }
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-canvas">
        <div className="flex items-center gap-3 text-sm text-fg-secondary">
          <Spinner size={20} />
          <span>{t("checkingAuth")}</span>
        </div>
      </div>
    );
  }

  const navGroups = [
    {
      label: t("groupAtelier"),
      items: [
        { href: "/account", label: t("menu.profile"), icon: User },
        { href: "/account/orders", label: t("menu.orders"), icon: Package },
        { href: "/account/returns", label: t("menu.returns"), icon: RotateCcw },
        { href: "/account/addresses", label: t("menu.addresses"), icon: MapPin },
      ],
    },
    {
      label: t("groupPrivileges"),
      items: [
        { href: "/account/points", label: t("menu.points"), icon: Gift },
        { href: "/account/referrals", label: t("menu.referral"), icon: Users },
        { href: "/account/gift-cards", label: t("menu.giftCards"), icon: CreditCard },
        { href: "/account/wishlist", label: t("menu.wishlist"), icon: Heart },
      ],
    },
    {
      label: t("groupSecurity"),
      items: [
        { href: "/account/change-password", label: t("menu.changePassword"), icon: KeyRound },
      ],
    },
  ];

  const allItems = navGroups.flatMap((group) => group.items);
  const initials = (user?.name || user?.email || "M").trim().charAt(0).toUpperCase();

  return (
    <div className="min-h-[80vh] bg-canvas pb-16 pt-6 md:pt-10">
      <div className="container-page">
        {/* Mobile Horizontal Maison Nav */}
        <div className="mb-6 lg:hidden">
          <div className="mb-4 flex items-center justify-between gap-3 rounded-[2px] border border-line bg-surface p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border border-bronze/40 bg-elevated font-display text-lg font-medium text-fg">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-medium text-fg">
                  {user?.name || t("menu.profile")}
                </p>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-fg-secondary">
                  <span
                    className={cn(
                      "rounded-[2px] border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em]",
                      tier.badge
                    )}
                  >
                    {t(`tiers.${tier.id}`)}
                  </span>
                  <span className="font-mono tabular-nums text-bronze">
                    {points.toLocaleString()} pts
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                router.replace("/dang-nhap");
              }}
              aria-label={t("menu.logout")}
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] border border-error/30 bg-error-light text-error transition-colors hover:opacity-85"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label={t("menu.profile")}
            className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar"
          >
            {allItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[2px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors",
                    active
                      ? "border-cta bg-cta font-semibold text-cta-fg"
                      : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[300px_1fr] lg:gap-10">
          {/* Desktop Sticky Member Sidebar */}
          <aside className="hidden self-start lg:sticky lg:top-24 lg:block">
            <div className="space-y-4">
              {/* Parisian Maison Engraved Atelier Pass */}
              <TiltCard maxTilt={6}>
                <div
                  className={cn(
                    "relative overflow-hidden rounded-[2px] border p-5",
                    tier.surface,
                    tier.border
                  )}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2 border border-bronze/20"
                  />
                  <div className="relative flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("atelierPass")}
                    </span>
                    <span
                      className={cn(
                        "rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]",
                        tier.badge
                      )}
                    >
                      {t(`tiers.${tier.id}`)}
                    </span>
                  </div>

                  <div className="relative mt-5 flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[2px] border border-bronze/40 bg-canvas font-display text-xl font-medium text-fg">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-xl font-medium text-fg">
                        {user?.name || t("menu.profile")}
                      </p>
                      <p className="truncate text-xs text-fg-muted">{user?.email}</p>
                    </div>
                  </div>

                  <div className="relative mt-5 flex items-end justify-between border-t border-line pt-4">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
                        {t("livePoints")}
                      </p>
                      <p className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-fg">
                        {points.toLocaleString()}
                      </p>
                    </div>
                    <Link
                      href="/account/points"
                      className="text-xs font-medium text-bronze underline-offset-4 transition-colors hover:text-fg hover:underline"
                    >
                      {t("viewPrivileges")}
                    </Link>
                  </div>
                </div>
              </TiltCard>

              {/* Grouped Navigation */}
              <div className="overflow-hidden rounded-[2px] border border-line bg-surface p-3">
                <Link
                  href="/"
                  className="mb-2 flex min-h-[44px] items-center gap-2.5 rounded-[2px] px-3.5 py-2 text-sm font-medium text-fg-secondary transition-colors hover:bg-tint hover:text-fg"
                >
                  <Home className="h-4 w-4 text-fg-muted" aria-hidden="true" />
                  <span>{tNav("home")}</span>
                </Link>

                <nav className="space-y-4" aria-label={t("menu.profile")}>
                  {navGroups.map((group) => (
                    <div key={group.label}>
                      <p className="mb-1.5 px-3.5 font-mono text-[10px] uppercase tracking-[0.18em] text-fg-muted">
                        {group.label}
                      </p>
                      <div className="space-y-0.5">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const active = pathname === item.href;
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              scroll={false}
                              aria-current={active ? "page" : undefined}
                              className={cn(
                                "group relative flex min-h-[44px] items-center gap-2.5 rounded-[2px] px-3.5 py-2 text-sm font-medium transition-colors",
                                active
                                  ? "bg-elevated text-fg"
                                  : "text-fg-secondary hover:bg-tint hover:text-fg"
                              )}
                            >
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 bg-bronze transition-opacity",
                                  active ? "opacity-100" : "opacity-0 group-hover:opacity-40"
                                )}
                              />
                              <Icon
                                className={cn(
                                  "h-4 w-4 shrink-0",
                                  active ? "text-bronze" : "text-fg-muted group-hover:text-fg"
                                )}
                                aria-hidden="true"
                              />
                              <span>{item.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </nav>

                <div className="mt-4 border-t border-line pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      router.replace("/dang-nhap");
                    }}
                    className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[2px] px-3.5 py-2 text-left text-sm font-medium text-error transition-colors hover:bg-error-light"
                  >
                    <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t("menu.logout")}</span>
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Account Content */}
          <section className="min-w-0">{children}</section>
        </div>
      </div>
    </div>
  );
}

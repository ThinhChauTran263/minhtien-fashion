"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  BarChart3,
  Boxes,
  Image as ImageIcon,
  LayoutDashboard,
  Mail,
  Package,
  RotateCcw,
  Factory,
  Ruler,
  Settings,
  ShoppingCart,
  Ticket,
  Users,
  FileText,
  Layers,
  CreditCard,
  Zap,
  Scissors,
  Sparkles,
  CalendarRange,
  X,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { adminApi } from "@/lib/api";

interface NavItem {
  key: string;
  href: string;
  icon: typeof LayoutDashboard;
  badge?: boolean;
  adminOnly?: boolean;
}

const navGroups: Array<{ groupKey: string; items: NavItem[] }> = [
  {
    groupKey: "groupOverview",
    items: [
      { key: "dashboard", href: "/admin", icon: LayoutDashboard },
      { key: "reports", href: "/admin/reports", icon: BarChart3 },
    ],
  },
  {
    groupKey: "groupSales",
    items: [
      { key: "orders", href: "/admin/orders", icon: ShoppingCart },
      { key: "returns", href: "/admin/returns", icon: RotateCcw },
      { key: "tailoring", href: "/admin/tailoring", icon: Scissors },
    ],
  },
  {
    groupKey: "groupCatalog",
    items: [
      { key: "products", href: "/admin/products", icon: Package },
      { key: "inventory", href: "/admin/inventory", icon: Boxes, badge: true },
      { key: "manufacturing", href: "/admin/manufacturing", icon: Factory },
      { key: "sizeGuide", href: "/admin/size-guide", icon: Ruler },
    ],
  },
  {
    groupKey: "groupMarketing",
    items: [
      { key: "showcase", href: "/admin/showcase", icon: Sparkles },
      { key: "campaigns", href: "/admin/campaigns", icon: CalendarRange },
      { key: "flashSale", href: "/admin/flash-sale", icon: Zap },
      { key: "bundles", href: "/admin/bundles", icon: Layers },
      { key: "vouchers", href: "/admin/vouchers", icon: Ticket },
      { key: "giftCards", href: "/admin/gift-cards", icon: CreditCard },
      { key: "banners", href: "/admin/banners", icon: ImageIcon },
    ],
  },
  {
    groupKey: "groupCustomersContent",
    items: [
      { key: "customers", href: "/admin/customers", icon: Users },
      { key: "blog", href: "/admin/blog", icon: FileText },
      { key: "newsletter", href: "/admin/newsletter", icon: Mail },
    ],
  },
  {
    groupKey: "groupSystem",
    items: [
      { key: "settings", href: "/admin/settings", icon: Settings, adminOnly: true },
    ],
  },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  userRole?: string;
}

export function Sidebar({ open, onClose, userRole = "ADMIN" }: SidebarProps) {
  const pathname = usePathname();
  const t = useTranslations("admin");
  const [lowStockCount, setLowStockCount] = useState(0);

  useEffect(() => {
    adminApi
      .getInventoryCounts()
      .then((res) =>
        setLowStockCount(
          (res.data.data?.lowStock ?? 0) + (res.data.data?.outOfStock ?? 0)
        )
      )
      .catch(() => undefined);
  }, []);

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  const isStaff = userRole === "STAFF";

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-canvas/75 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 z-50 flex h-full w-64 flex-col border-r border-line bg-surface transition-transform duration-200 ease-out-ui lg:static lg:z-auto lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
          <Link
            href="/admin"
            onClick={onClose}
            className="flex items-center gap-2.5 font-display text-lg font-medium uppercase tracking-[0.12em] text-fg"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-bronze/40 bg-elevated font-mono text-xs font-semibold text-bronze">
              MT
            </span>
            <span>{t("brand")}</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-tint hover:text-fg lg:hidden"
            aria-label={t("closeMenu")}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto p-3.5" aria-label={t("brand")}>
          {navGroups.map((group) => (
            <div key={group.groupKey}>
              <p className="mb-1.5 px-3 font-mono text-[10px] uppercase tracking-[0.18em] text-fg-muted">
                {t(`nav.${group.groupKey}`)}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  const showBadge = Boolean(item.badge && lowStockCount > 0);
                  const restricted = Boolean(item.adminOnly && isStaff);

                  if (restricted) {
                    return (
                      <div
                        key={item.href}
                        title={t("adminOnlyHint")}
                        className="flex min-h-[44px] items-center gap-3 rounded-[2px] px-3 py-2 text-sm font-medium text-fg-muted opacity-55"
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="flex-1 truncate">{t(`nav.${item.key}`)}</span>
                        <Lock className="h-3.5 w-3.5 shrink-0 text-fg-muted" aria-hidden="true" />
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex min-h-[44px] items-center gap-3 rounded-[2px] px-3 py-2 text-sm font-medium transition-colors",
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
                      <span className="flex-1 truncate">{t(`nav.${item.key}`)}</span>
                      {showBadge && (
                        <span className="flex h-5 min-w-[20px] items-center justify-center rounded-[2px] border border-error/40 bg-error-light px-1.5 font-mono text-[11px] font-semibold tabular-nums text-error">
                          {lowStockCount > 99 ? "99+" : lowStockCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}

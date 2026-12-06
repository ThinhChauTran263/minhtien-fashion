"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ExternalLink, LogOut, Menu } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { Sidebar } from "@/components/admin/sidebar";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Spinner } from "@/components/ui";
import { StatusPill } from "@/components/admin/admin-ui";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const t = useTranslations("admin");
  const { user, isAuthenticated, isHydrated, logout, hydrate } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const hasAccess = user?.role === "ADMIN" || user?.role === "STAFF";

  useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated || !hasAccess) {
      router.replace("/dang-nhap?next=%2Fadmin");
    }
  }, [isHydrated, isAuthenticated, hasAccess, router]);

  const handleLogout = async () => {
    await logout();
    router.replace("/dang-nhap");
  };

  if (!isHydrated || !isAuthenticated || !hasAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="flex items-center gap-3 text-sm text-fg-secondary">
          <Spinner size={20} />
          <span>{t("loading")}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-canvas text-fg">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userRole={user.role}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-canvas text-fg hover:border-line-strong lg:hidden"
              aria-label={t("openMenu")}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-line bg-canvas px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-fg-secondary transition-colors hover:border-line-strong hover:text-fg md:min-h-[36px]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("viewStorefront")}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle />

            <div className="hidden items-center gap-2.5 sm:flex">
              <StatusPill tone={user.role === "ADMIN" ? "champagne" : "ice"}>
                {user.role}
              </StatusPill>
              <span className="text-sm text-fg-secondary">
                {t("greeting")}{" "}
                <span className="font-medium text-fg">{user.name}</span>
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-[44px] items-center gap-2 rounded-[2px] border border-error/30 bg-error-light px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-error transition-opacity hover:opacity-85 md:min-h-[36px]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t("logout")}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-canvas p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useAuthStore } from "@/stores/auth-store";
import { useTheme } from "@/components/theme-provider";
import { api } from "@/lib/api";
import { safeRedirectPath } from "@/lib/security";

declare global {
  interface Window {
    google?: any;
  }
}

interface GoogleLoginButtonProps {
  nextPath?: string | null;
}

export function GoogleLoginButton({ nextPath }: GoogleLoginButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const { theme } = useTheme();
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const t = useTranslations("googleLogin");

  useEffect(() => {
    if (!clientId) return;
    if (typeof window === "undefined" || !ref.current) return;

    function init() {
      if (!window.google?.accounts?.id || !ref.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (resp: { credential: string }) => {
          try {
            const { data } = await api.post("/auth/google", { idToken: resp.credential });
            const user = data.data.user;
            setAuth(user);
            toast.success(t("successToast"));
            const fallback =
              user?.role === "ADMIN" || user?.role === "STAFF" ? "/admin" : "/";
            router.replace(safeRedirectPath(nextPath, fallback));
          } catch (err: any) {
            toast.error(err.response?.data?.message || t("failedToast"));
          }
        },
      });
      ref.current.innerHTML = "";
      window.google.accounts.id.renderButton(ref.current, {
        theme: theme === "dark" ? "filled_black" : "outline",
        size: "large",
        shape: "rectangular",
        width: 340,
        text: "continue_with",
      });
    }

    if (window.google?.accounts?.id) {
      init();
    } else {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src="https://accounts.google.com/gsi/client"]'
      );
      if (existing) {
        existing.addEventListener("load", init, { once: true });
      } else {
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = init;
        document.head.appendChild(script);
      }
    }
  }, [clientId, nextPath, router, setAuth, t, theme]);

  if (!clientId) {
    return (
      <button
        type="button"
        onClick={() => toast.info(t("notConfigured"))}
        className="flex min-h-[44px] w-full items-center justify-center gap-3 rounded-[2px] border border-line bg-canvas px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-fg transition-colors hover:border-line-strong hover:bg-tint"
      >
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12S6.7 21.6 12 21.6c6.9 0 9.6-4.9 9.6-7.4 0-.5-.1-.9-.1-1.3H12z"
          />
        </svg>
        <span>{t("continueWithGoogle")}</span>
      </button>
    );
  }

  return (
    <div className="flex min-h-[44px] items-center justify-center overflow-hidden rounded-[2px] border border-line bg-canvas p-1">
      <div ref={ref} />
    </div>
  );
}

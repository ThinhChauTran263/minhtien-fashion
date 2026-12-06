"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";
import { useTranslations } from "next-intl";

const STORAGE_KEY = "cookie-consent";

export function CookieConsent({ onAccept }: { onAccept?: () => void }) {
  const t = useTranslations("cookie");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);
  }, []);

  const handle = (accepted: boolean) => {
    localStorage.setItem(STORAGE_KEY, accepted ? "accepted" : "rejected");
    setVisible(false);
    if (accepted) onAccept?.();
  };

  if (!visible) return null;

  return (
    <div className="liquid-glass-card fixed bottom-24 left-3 right-3 z-50 p-5 shadow-elevated md:bottom-5 md:left-auto md:right-5 md:max-w-md safe-bottom animate-slideUp">
      <button
        type="button"
        onClick={() => handle(false)}
        className="absolute right-2.5 top-2.5 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-fg-secondary transition-colors hover:bg-tint hover:text-fg"
        aria-label={t("close")}
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-center gap-2.5 pr-10">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-line bg-elevated text-bronze">
          <Cookie className="h-4 w-4" aria-hidden="true" />
        </span>
        <h3 className="font-display text-lg font-medium text-fg">{t("title")}</h3>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-fg-secondary">
        {t.rich("text", {
          link: (chunks) => (
            <Link href="/guides/faq" className="text-bronze underline-offset-4 hover:underline">
              {chunks}
            </Link>
          ),
        })}
      </p>

      <div className="mt-4 flex gap-2.5">
        <button
          type="button"
          onClick={() => handle(true)}
          className="btn-primary flex-1 text-sm"
        >
          {t("accept")}
        </button>
        <button
          type="button"
          onClick={() => handle(false)}
          className="btn-outline text-sm"
        >
          {t("reject")}
        </button>
      </div>
    </div>
  );
}

export function hasConsent(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(STORAGE_KEY) === "accepted";
}

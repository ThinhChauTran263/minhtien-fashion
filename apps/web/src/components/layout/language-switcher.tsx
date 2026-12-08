"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Check, Globe } from "lucide-react";
import { useState, useRef, useEffect, useTransition } from "react";
import { setLocale } from "@/i18n/locale";
import { locales, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

const codes: Record<Locale, string> = { vi: "VI", en: "EN" };

export function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const t = useTranslations("language");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("click", handler);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", handler);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const change = (l: Locale) => {
    setOpen(false);
    if (l === locale) return;
    startTransition(async () => {
      await setLocale(l);
      router.refresh();
    });
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={isPending}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t("label")}
        className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[2px] px-2 text-xs font-mono uppercase tracking-wider text-fg transition-[color,opacity,transform] duration-150 ease-out-ui active:scale-95 disabled:opacity-50 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-65"
      >
        <Globe className="h-4 w-4 text-bronze" aria-hidden="true" />
        <span>{codes[locale]}</span>
      </button>

      {open && (
        <div
          role="menu"
          data-surface-reset=""
          className="absolute right-0 top-full z-[120] mt-2 min-w-[158px] overflow-hidden rounded-[2px] border border-line-strong bg-surface/95 p-1 text-fg shadow-elevated backdrop-blur-xl animate-slideUp"
        >
          {locales.map((l) => {
            const active = locale === l;
            return (
              <button
                key={l}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => change(l)}
                className={cn(
                  "flex min-h-[44px] w-full items-center justify-between rounded-[2px] px-3 py-2 text-left text-sm transition-colors duration-150",
                  active
                    ? "bg-tint font-semibold text-fg"
                    : "font-normal text-fg-secondary [@media(hover:hover)_and_(pointer:fine)]:hover:bg-tint [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                )}
              >
                <span>{t(l)}</span>
                {active && <Check className="h-3.5 w-3.5 text-bronze" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

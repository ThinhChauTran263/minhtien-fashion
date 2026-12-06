"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { useTranslations } from "next-intl";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations();

  useEffect(() => {
    console.error("[App error]", error);
  }, [error]);

  return (
    <div className="flex min-h-[65vh] items-center justify-center bg-canvas px-4 py-16">
      <div className="liquid-glass-card w-full max-w-md p-8 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-error/30 bg-error-light text-error">
          <AlertCircle className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-fg">
          {t("errorPage.title")}
        </h1>
        <p className="mt-2.5 text-sm leading-6 text-fg-secondary">
          {t("errorPage.text")}
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="btn-primary w-full sm:w-auto">
            {t("errorPage.retry")}
          </button>
          <Link href="/" className="btn-outline w-full sm:w-auto">
            {t("common.backHome")}
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { ShieldX, Mail } from "lucide-react";
import { useTranslations } from "next-intl";

interface AccountBlockedProps {
  email?: string;
  reason?: string;
}

export function AccountBlocked({ email, reason }: AccountBlockedProps) {
  const t = useTranslations("auth");

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md rounded-[2px] border border-line bg-surface p-8 text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-[2px] border border-error/30 bg-error-light">
          <ShieldX className="h-6 w-6 text-error" aria-hidden="true" />
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-bronze">
          {t("blockedOverline")}
        </p>
        <h1 className="mt-2 font-display text-3xl font-medium text-fg">
          {t("blockedTitle")}
        </h1>
        {email && (
          <p className="mt-3 text-sm text-fg-secondary">
            {t("blockedAccountPrefix")}{" "}
            <span className="font-mono font-medium text-fg">{email}</span>{" "}
            {t("blockedAccountSuffix")}
          </p>
        )}
        {reason && (
          <div className="mt-5 rounded-[2px] border border-error/30 bg-error-light px-4 py-3 text-left">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-error">
              {t("blockedReasonLabel")}
            </p>
            <p className="mt-1 text-sm text-fg">{reason}</p>
          </div>
        )}
        <p className="mt-5 flex items-center justify-center gap-2 text-xs leading-relaxed text-fg-muted">
          <Mail className="h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
          <span>{t("blockedSupportHint")}</span>
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/dang-nhap" className="btn-primary">
            {t("blockedSwitchAccount")}
          </Link>
          <Link href="/dang-ky" className="btn-secondary">
            {t("blockedCreateAccount")}
          </Link>
        </div>
      </div>
    </div>
  );
}

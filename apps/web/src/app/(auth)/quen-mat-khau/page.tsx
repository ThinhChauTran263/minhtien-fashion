"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle2, ShieldCheck, KeyRound, Clock } from "lucide-react";
import { useTranslations } from "next-intl";
import { authApi } from "@/lib/api";
import { MEDIA_HERO, MEDIA_HERO_LIGHT } from "@/lib/catalog-media";
import { AuthSplitShell } from "@/components/auth/auth-split-shell";
import { Button, Input } from "@/components/ui";

export default function ForgotPasswordPage() {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await authApi.forgotPassword(email);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.response?.data?.message || t("genericError"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitShell
      lightMediaSrc={MEDIA_HERO_LIGHT.desktop}
      darkMediaSrc={MEDIA_HERO.desktop}
      mediaAlt="Minh Tiến Account Recovery"
      overline={t("sideOverline")}
      title={
        <>
          {t("recoverySidePrefix")}{" "}
          <span className="italic text-[#C5B392]">{t("recoverySideAccent")}</span>
        </>
      }
      description={t("recoverySideText")}
      highlights={[
        { icon: <KeyRound className="h-4 w-4" aria-hidden="true" />, text: t("recoveryPoint1") },
        { icon: <Clock className="h-4 w-4" aria-hidden="true" />, text: t("recoveryPoint2") },
        { icon: <ShieldCheck className="h-4 w-4" aria-hidden="true" />, text: t("sidePoint3") },
      ]}
    >
      <Link
        href="/dang-nhap"
        className="mb-5 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-fg-secondary transition-colors hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t("backToLogin")}
      </Link>

      {submitted ? (
        <div className="py-4 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-[2px] border border-bronze/40 bg-bronze/10">
            <CheckCircle2 className="h-7 w-7 text-bronze" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl font-medium text-fg">{t("forgotSent")}</h1>
          <p className="mt-3 text-sm leading-6 text-fg-secondary [&>b]:text-fg">
            {t.rich("forgotSentText", {
              email,
              b: (chunks) => <b>{chunks}</b>,
            })}
          </p>
          <Link href="/dang-nhap" className="btn-primary mt-7 w-full">
            {t("forgotBackHome")}
          </Link>
        </div>
      ) : (
        <>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-bronze">
            {t("forgotOverline")}
          </p>
          <h1 className="mt-2.5 font-display text-3xl font-medium text-fg">
            {t("forgotTitle")}
          </h1>
          <p className="mt-2 text-sm leading-6 text-fg-secondary">{t("forgotText")}</p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {error && (
              <div
                role="alert"
                className="rounded-[2px] border border-error/30 bg-error-light px-4 py-3 text-sm text-error"
              >
                {error}
              </div>
            )}

            <Input
              id="forgot-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              label={tCommon("email")}
              icon={<Mail className="h-4 w-4" aria-hidden="true" />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("emailPlaceholder")}
            />

            <Button type="submit" loading={submitting} fullWidth size="lg">
              {submitting ? tCommon("submitting") : t("forgotSubmit")}
            </Button>
          </form>
        </>
      )}
    </AuthSplitShell>
  );
}

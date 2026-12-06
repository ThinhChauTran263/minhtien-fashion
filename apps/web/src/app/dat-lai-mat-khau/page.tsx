"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, KeyRound, ShieldCheck, ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { authApi } from "@/lib/api";
import { MEDIA_DAYLIGHT } from "@/lib/catalog-media";
import { AuthSplitShell } from "@/components/auth/auth-split-shell";
import { PasswordField, PasswordStrengthMeter } from "@/components/auth/password-field";
import { Button, Spinner } from "@/components/ui";

function ResetPasswordContent() {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError(t("resetInvalidToken"));
      return;
    }
    if (password.length < 6) {
      setError(t("resetMinLength"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("resetMismatch"));
      return;
    }

    setSubmitting(true);
    try {
      await authApi.resetPassword(token, password);
      setSuccess(true);
      setTimeout(() => router.push("/dang-nhap"), 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || t("resetTokenExpired"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitShell
      lightMediaSrc={MEDIA_DAYLIGHT.savoirFaire}
      darkMediaSrc="/media/lookbook-3.png"
      mediaAlt="Minh Tiến Security Reset"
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

      {success ? (
        <div className="py-4 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-[2px] border border-bronze/40 bg-bronze/10">
            <CheckCircle2 className="h-7 w-7 text-bronze" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl font-medium text-fg">
            {t("resetSuccessTitle")}
          </h1>
          <p className="mt-3 text-sm leading-6 text-fg-secondary">{t("resetSuccessText")}</p>
        </div>
      ) : (
        <>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-bronze">
            {t("resetOverline")}
          </p>
          <h1 className="mt-2.5 font-display text-3xl font-medium text-fg">
            {t("resetTitle")}
          </h1>
          <p className="mt-2 text-sm leading-6 text-fg-secondary">{t("resetText")}</p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {error && (
              <div
                role="alert"
                className="rounded-[2px] border border-error/30 bg-error-light px-4 py-3 text-sm text-error"
              >
                {error}
              </div>
            )}

            <div>
              <PasswordField
                id="reset-password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                label={t("resetNewPassword")}
                placeholder={t("resetNewPasswordPlaceholder")}
                required
                minLength={6}
                autoComplete="new-password"
              />
              <PasswordStrengthMeter password={password} />
            </div>

            <PasswordField
              id="reset-confirm"
              name="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              label={t("resetConfirm")}
              placeholder={t("resetConfirmPlaceholder")}
              required
              minLength={6}
              autoComplete="new-password"
              error={
                confirmPassword && confirmPassword !== password ? t("resetMismatch") : undefined
              }
            />

            <Button type="submit" loading={submitting} disabled={!token} fullWidth size="lg">
              {submitting ? tCommon("processing") : t("resetSubmit")}
            </Button>
          </form>
        </>
      )}
    </AuthSplitShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center bg-canvas">
          <Spinner size={28} />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}

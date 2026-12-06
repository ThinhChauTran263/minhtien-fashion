"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { ArrowRight, Mail, ShieldCheck, Star, Truck } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { authApi } from "@/lib/api";
import { MEDIA_HERO, MEDIA_HERO_LIGHT } from "@/lib/catalog-media";
import { safeRedirectPath } from "@/lib/security";
import { AuthSplitShell } from "@/components/auth/auth-split-shell";
import { GoogleLoginButton } from "@/components/auth/google-login-button";
import { PasswordField } from "@/components/auth/password-field";
import { Button, Input, Spinner } from "@/components/ui";

function LoginContent() {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const rawNext = searchParams.get("next");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await authApi.login(form);
      const user = data.data.user;
      setAuth(user);
      const fallback = user.role === "ADMIN" || user.role === "STAFF" ? "/admin" : "/";
      router.replace(safeRedirectPath(rawNext, fallback));
    } catch (err: any) {
      const message = err.response?.data?.error || t("loginFailed");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitShell
      lightMediaSrc={MEDIA_HERO_LIGHT.desktop}
      darkMediaSrc={MEDIA_HERO.desktop}
      mediaAlt="Minh Tiến Maison"
      overline={t("sideOverline")}
      title={
        <>
          {t("sideTitlePrefix")}{" "}
          <span className="italic text-[#C5B392]">{t("sideTitleAccent")}</span>
        </>
      }
      description={t("sideText")}
      highlights={[
        { icon: <Star className="h-4 w-4" aria-hidden="true" />, text: t("sidePoint1") },
        { icon: <Truck className="h-4 w-4" aria-hidden="true" />, text: t("sidePoint2") },
        { icon: <ShieldCheck className="h-4 w-4" aria-hidden="true" />, text: t("sidePoint3") },
      ]}
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-bronze">
        {t("loginOverline")}
      </p>
      <h1 className="mt-2.5 font-display text-3xl font-medium text-fg sm:text-4xl">
        {t("loginTitle")}
      </h1>
      <p className="mt-1.5 text-sm text-fg-secondary">{t("loginSubtitle")}</p>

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
          id="login-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          label={tCommon("email")}
          icon={<Mail className="h-4 w-4" aria-hidden="true" />}
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder={t("emailPlaceholder")}
        />

        <PasswordField
          id="login-password"
          name="password"
          required
          autoComplete="current-password"
          label={t("passwordLabel")}
          labelTrailing={
            <Link
              href="/quen-mat-khau"
              className="inline-flex min-h-[44px] items-center text-xs font-medium text-bronze transition-colors hover:text-fg md:min-h-0"
            >
              {t("forgotPassword")}
            </Link>
          }
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          placeholder={t("passwordPlaceholder")}
        />

        <Button
          type="submit"
          loading={loading}
          fullWidth
          size="lg"
          className="group"
        >
          {loading ? tCommon("processing") : t("loginSubmit")}
          {!loading && (
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          )}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-line" />
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-muted">
          {tCommon("or")}
        </span>
        <div className="h-px flex-1 bg-line" />
      </div>

      <GoogleLoginButton nextPath={rawNext} />

      <p className="mt-7 text-center text-sm text-fg-secondary">
        {t("loginNoAccount")}{" "}
        <Link
          href="/dang-ky"
          className="font-medium text-fg underline underline-offset-4 transition-colors hover:text-bronze"
        >
          {t("loginRegisterLink")}
        </Link>
      </p>
    </AuthSplitShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center bg-canvas">
          <Spinner size={28} />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}

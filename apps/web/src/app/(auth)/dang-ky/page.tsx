"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowRight, BadgeCheck, Mail, Ruler, Truck, User } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { authApi } from "@/lib/api";
import { MEDIA_DAYLIGHT } from "@/lib/catalog-media";
import { AuthSplitShell } from "@/components/auth/auth-split-shell";
import { GoogleLoginButton } from "@/components/auth/google-login-button";
import { PasswordField, PasswordStrengthMeter } from "@/components/auth/password-field";
import { Button, Input } from "@/components/ui";

export default function RegisterPage() {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await authApi.register(form);
      setAuth(data.data.user);
      router.push("/");
    } catch (err: any) {
      setError(err.response?.data?.error || t("registerFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitShell
      lightMediaSrc={MEDIA_DAYLIGHT.savoirFaire}
      darkMediaSrc="/media/lookbook-3.png"
      mediaAlt="Minh Tiến Atelier Member"
      overline={t("sideOverline")}
      title={
        <>
          {t("registerSidePrefix")}{" "}
          <span className="italic text-[#C5B392]">{t("registerSideAccent")}</span>
        </>
      }
      description={t("registerSideText")}
      highlights={[
        { icon: <BadgeCheck className="h-4 w-4" aria-hidden="true" />, text: t("registerPoint1") },
        { icon: <Truck className="h-4 w-4" aria-hidden="true" />, text: t("registerPoint2") },
        { icon: <Ruler className="h-4 w-4" aria-hidden="true" />, text: t("registerPoint3") },
      ]}
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-bronze">
        {t("registerOverline")}
      </p>
      <h1 className="mt-2.5 font-display text-3xl font-medium text-fg sm:text-4xl">
        {t("registerTitle")}
      </h1>
      <p className="mt-1.5 text-sm text-fg-secondary">{t("registerSubtitle")}</p>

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
          id="reg-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          label={tCommon("name")}
          icon={<User className="h-4 w-4" aria-hidden="true" />}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder={t("namePlaceholder")}
        />

        <Input
          id="reg-email"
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

        <div>
          <PasswordField
            id="reg-password"
            name="password"
            required
            minLength={6}
            autoComplete="new-password"
            label={t("passwordLabel")}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder={t("passwordMinHint")}
          />
          <PasswordStrengthMeter password={form.password} />
        </div>

        <Button
          type="submit"
          loading={loading}
          fullWidth
          size="lg"
          className="group"
        >
          {loading ? tCommon("processing") : t("registerSubmit")}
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

      <GoogleLoginButton />

      <p className="mt-7 text-center text-sm text-fg-secondary">
        {t("registerHasAccount")}{" "}
        <Link
          href="/dang-nhap"
          className="font-medium text-fg underline underline-offset-4 transition-colors hover:text-bronze"
        >
          {t("registerLoginLink")}
        </Link>
      </p>
    </AuthSplitShell>
  );
}

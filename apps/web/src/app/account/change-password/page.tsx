"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { userApi } from "@/lib/api";
import { PasswordField, PasswordStrengthMeter } from "@/components/auth/password-field";
import { Button, PageHeader } from "@/components/ui";

export default function ChangePasswordPage() {
  const t = useTranslations("account");
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.newPassword.length < 6) return toast.error(t("passwordMin"));
    if (form.newPassword !== form.confirmPassword) return toast.error(t("passwordMismatch"));
    setLoading(true);
    try {
      await userApi.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      toast.success(t("passwordUpdateSuccess"));
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: any) {
      toast.error(err.response?.data?.error || t("passwordUpdateError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        compact
        overline={t("securityOverline")}
        title={t("passwordTitle")}
      />

      <form onSubmit={submit} className="card max-w-xl p-6 md:p-8">
        <div className="space-y-5">
          <PasswordField
            id="current-password"
            name="currentPassword"
            required
            autoComplete="current-password"
            label={t("passwordCurrent")}
            placeholder={t("passwordCurrent")}
            value={form.currentPassword}
            onChange={(event) =>
              setForm({ ...form, currentPassword: event.target.value })
            }
          />

          <div>
            <PasswordField
              id="new-password"
              name="newPassword"
              required
              minLength={6}
              autoComplete="new-password"
              label={t("passwordNew")}
              placeholder={t("passwordNew")}
              value={form.newPassword}
              onChange={(event) => setForm({ ...form, newPassword: event.target.value })}
            />
            <PasswordStrengthMeter password={form.newPassword} />
          </div>

          <PasswordField
            id="confirm-password"
            name="confirmPassword"
            required
            minLength={6}
            autoComplete="new-password"
            label={t("passwordConfirm")}
            placeholder={t("passwordConfirm")}
            value={form.confirmPassword}
            onChange={(event) =>
              setForm({ ...form, confirmPassword: event.target.value })
            }
            error={
              form.confirmPassword && form.confirmPassword !== form.newPassword
                ? t("passwordMismatch")
                : undefined
            }
          />
        </div>

        <Button type="submit" loading={loading} fullWidth size="lg" className="mt-6">
          {loading ? t("passwordSaving") : t("passwordSubmit")}
        </Button>
      </form>
    </div>
  );
}

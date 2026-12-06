"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Lock, Save, Settings } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { adminApi } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { Button, Skeleton } from "@/components/ui";

type SettingsForm = {
  shopName: string;
  contactEmail: string;
  hotline: string;
  address: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  freeShippingThreshold: number;
  defaultShippingFee: number;
  seoTitle?: string;
  seoDescription?: string;
  announcementBanner?: string;
};

const defaultValues: SettingsForm = {
  shopName: "Minh Tien Fashion",
  contactEmail: "support@minhtien.vn",
  hotline: "0900000001",
  address: "Ho Chi Minh City, Vietnam",
  facebookUrl: "",
  instagramUrl: "",
  tiktokUrl: "",
  freeShippingThreshold: 500000,
  defaultShippingFee: 30000,
  seoTitle: "Minh Tien Fashion - Menswear Essentials",
  seoDescription:
    "Premium menswear essentials with refined materials and modern fit.",
  announcementBanner: "",
};

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-fg-secondary">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-error">{error}</span>}
    </label>
  );
}

export default function AdminSettingsPage() {
  const t = useTranslations("admin.settings");
  const tAdmin = useTranslations("admin");
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "ADMIN";
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const settingsSchema = useMemo(
    () =>
      z.object({
        shopName: z.string().min(1, t("required")),
        contactEmail: z.string().email(t("invalidEmail")),
        hotline: z.string().min(1, t("required")),
        address: z.string().min(1, t("required")),
        facebookUrl: z.string().url(t("invalidUrl")).or(z.literal("")),
        instagramUrl: z.string().url(t("invalidUrl")).or(z.literal("")),
        tiktokUrl: z.string().url(t("invalidUrl")).or(z.literal("")),
        freeShippingThreshold: z.coerce.number().min(0),
        defaultShippingFee: z.coerce.number().min(0),
        seoTitle: z.string().optional(),
        seoDescription: z.string().optional(),
        announcementBanner: z.string().optional(),
      }),
    [t]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    defaultValues,
  });

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    adminApi
      .getSettings()
      .then((res) => reset({ ...defaultValues, ...(res.data.data ?? {}) }))
      .catch(() => toast.error(t("loadError")))
      .finally(() => setLoading(false));
  }, [isAdmin, reset, t]);

  const onSubmit = async (values: SettingsForm) => {
    setSaving(true);
    try {
      await adminApi.updateSettings(values);
      toast.success(t("saved"));
      reset(values);
    } catch {
      toast.error(t("saveError"));
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <AdminPageHeader
          overline="System"
          title={t("title")}
          subtitle={t("subtitle")}
        />
        <div className="flex items-start gap-3 rounded-[2px] border border-warning/35 bg-warning-light p-6 text-fg">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
          <div>
            <p className="font-semibold text-fg">{tAdmin("adminOnlyTitle")}</p>
            <p className="mt-1 text-sm text-fg-secondary">{tAdmin("adminOnlyHint")}</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return <Skeleton className="h-96 w-full rounded-[2px]" />;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="System Configuration"
        title={
          <span className="inline-flex items-center gap-2.5">
            <Settings className="h-6 w-6 text-bronze" aria-hidden="true" />
            <span>{t("title")}</span>
          </span>
        }
        subtitle={t("subtitle")}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <section className="rounded-[2px] border border-line bg-surface p-6">
          <h2 className="mb-4 font-display text-xl font-medium text-fg">
            {t("storeInfo")}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label={t("shopName")} error={errors.shopName?.message}>
              <input className="input" {...register("shopName")} />
            </Field>
            <Field label={t("contactEmail")} error={errors.contactEmail?.message}>
              <input className="input" type="email" {...register("contactEmail")} />
            </Field>
            <Field label={t("hotline")} error={errors.hotline?.message}>
              <input className="input font-mono tabular-nums" {...register("hotline")} />
            </Field>
            <Field label={t("address")} error={errors.address?.message}>
              <input className="input" {...register("address")} />
            </Field>
          </div>
        </section>

        <section className="rounded-[2px] border border-line bg-surface p-6">
          <h2 className="mb-4 font-display text-xl font-medium text-fg">
            {t("social")}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Field label={t("facebookUrl")} error={errors.facebookUrl?.message}>
              <input className="input" {...register("facebookUrl")} />
            </Field>
            <Field label={t("instagramUrl")} error={errors.instagramUrl?.message}>
              <input className="input" {...register("instagramUrl")} />
            </Field>
            <Field label={t("tiktokUrl")} error={errors.tiktokUrl?.message}>
              <input className="input" {...register("tiktokUrl")} />
            </Field>
          </div>
        </section>

        <section className="rounded-[2px] border border-line bg-surface p-6">
          <h2 className="mb-4 font-display text-xl font-medium text-fg">
            {t("operations")}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field
              label={t("freeShippingThreshold")}
              error={errors.freeShippingThreshold?.message}
            >
              <input
                className="input font-mono tabular-nums"
                type="number"
                min={0}
                step={1000}
                {...register("freeShippingThreshold")}
              />
            </Field>
            <Field
              label={t("defaultShippingFee")}
              error={errors.defaultShippingFee?.message}
            >
              <input
                className="input font-mono tabular-nums"
                type="number"
                min={0}
                step={1000}
                {...register("defaultShippingFee")}
              />
            </Field>
          </div>
        </section>

        <section className="rounded-[2px] border border-line bg-surface p-6">
          <h2 className="mb-4 font-display text-xl font-medium text-fg">
            {t("seo")}
          </h2>
          <div className="space-y-4">
            <Field label={t("seoTitle")} error={errors.seoTitle?.message}>
              <input className="input" {...register("seoTitle")} />
            </Field>
            <Field label={t("seoDescription")} error={errors.seoDescription?.message}>
              <textarea className="input" rows={3} {...register("seoDescription")} />
            </Field>
            <Field
              label={t("announcementBanner")}
              error={errors.announcementBanner?.message}
            >
              <textarea
                className="input"
                rows={3}
                placeholder={t("announcementPlaceholder")}
                {...register("announcementBanner")}
              />
            </Field>
          </div>
        </section>

        <div className="flex justify-end">
          <Button type="submit" loading={saving}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? t("saving") : t("save")}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}

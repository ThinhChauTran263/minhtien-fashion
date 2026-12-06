"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Heart, Package, Truck, Upload, User, Phone, ImageIcon, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { orderApi, uploadApi, userApi } from "@/lib/api";
import { resolveProductImage } from "@/lib/catalog-media";
import { formatDate } from "@/lib/customer-utils";
import { useAuthStore } from "@/stores/auth-store";
import { Reveal } from "@/components/motion/reveal";
import { Button, Input, PageHeader } from "@/components/ui";

interface Profile {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  avatar?: string | null;
  role: string;
  createdAt: string;
}

export default function AccountPage() {
  const t = useTranslations("account");
  const setUser = useAuthStore((state) => state.setUser);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ name: "", phone: "", avatar: "" });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const { data, refetch } = useQuery({
    queryKey: ["account", "profile-overview"],
    queryFn: async () => {
      const [profileRes, ordersRes, wishlistRes] = await Promise.all([
        userApi.getProfile(),
        orderApi.getAll(),
        userApi.getWishlist(),
      ]);
      const orders = ordersRes.data.data ?? [];
      return {
        profile: profileRes.data.data as Profile,
        stats: {
          orders: orders.length,
          shipping: orders.filter((o: any) =>
            ["CONFIRMED", "PROCESSING", "SHIPPING"].includes(o.status)
          ).length,
          wishlist: (wishlistRes.data.data ?? []).length,
        },
      };
    },
    staleTime: 60_000,
  });

  const profile = data?.profile;
  const stats = data?.stats ?? { orders: 0, shipping: 0, wishlist: 0 };

  useEffect(() => {
    if (!profile) return;
    setForm({
      name: profile.name ?? "",
      phone: profile.phone ?? "",
      avatar: profile.avatar ?? "",
    });
  }, [profile]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error(t("profileNameRequired"));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim() || undefined,
        avatar: form.avatar.trim() || null,
      };
      const { data: response } = await userApi.updateProfile(payload);
      setUser(response.data);
      await refetch();
      toast.success(t("profileUpdateSuccess"));
    } catch (err: any) {
      toast.error(err.response?.data?.error || t("profileUpdateError"));
    } finally {
      setSaving(false);
    }
  };

  const uploadAvatar = async (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(t("avatarInvalidType"));
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.error(t("avatarTooLarge"));
      return;
    }

    setUploading(true);
    try {
      const { data: response } = await uploadApi.uploadPublicImage(file);
      setForm((current) => ({ ...current, avatar: response.data.url }));
      toast.success(t("avatarUploadSuccess"));
    } catch (err: any) {
      toast.error(err.response?.data?.error || t("avatarUploadError"));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const avatarPreview = form.avatar.trim()
    ? resolveProductImage(form.avatar.trim(), "polo-navy")
    : "";

  return (
    <div>
      <PageHeader
        compact
        overline={t("overline")}
        title={t("profileTitle")}
        description={t("profileSubtitle")}
      />

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat icon={Package} label={t("totalOrders")} value={stats.orders} delay={0.04} />
        <Stat icon={Truck} label={t("shippingOrders")} value={stats.shipping} delay={0.08} />
        <Stat icon={Heart} label={t("wishlistCount")} value={stats.wishlist} delay={0.12} />
      </div>

      <Reveal direction="up" delay={0.1}>
        <div className="mt-6 rounded-[2px] border border-line bg-surface p-6 md:p-8">
          <div className="mb-7 flex items-center gap-4 border-b border-line pb-6">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[2px] border border-bronze/40 bg-elevated font-display text-2xl font-medium text-fg">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt={form.name || t("profileAvatarAlt")}
                  className="h-full w-full object-cover"
                />
              ) : (
                profile?.name?.charAt(0).toUpperCase() ?? "M"
              )}
            </div>
            <div className="min-w-0">
              <p className="font-display text-2xl font-medium text-fg">
                {profile?.name ?? "..."}
              </p>
              <p className="truncate font-mono text-xs text-fg-secondary">
                {profile?.email ?? "..."}
              </p>
            </div>
          </div>

          <form onSubmit={submit} className="mb-7 grid grid-cols-1 gap-5 md:grid-cols-2">
            <Input
              id="profile-name"
              label={t("labelName")}
              icon={<User className="h-4 w-4" aria-hidden="true" />}
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
              maxLength={100}
              required
            />

            <Input
              id="profile-phone"
              label={t("labelPhone")}
              icon={<Phone className="h-4 w-4" aria-hidden="true" />}
              value={form.phone}
              onChange={(event) =>
                setForm((current) => ({ ...current, phone: event.target.value }))
              }
              placeholder="0901234567"
            />

            <div className="md:col-span-2">
              <label
                htmlFor="profile-avatar"
                className="mb-1.5 block text-sm font-medium text-fg-secondary"
              >
                {t("labelAvatar")}
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <div className="relative flex-1">
                  <ImageIcon
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="profile-avatar"
                    value={form.avatar}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, avatar: event.target.value }))
                    }
                    className="input pl-10"
                    placeholder="https://..."
                  />
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(event) => uploadAvatar(event.target.files?.[0])}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading || saving}
                  loading={uploading}
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  {uploading ? t("avatarUploading") : t("avatarUpload")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setForm((current) => ({ ...current, avatar: "" }))}
                  disabled={uploading || saving || !form.avatar}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  {t("avatarRemove")}
                </Button>
              </div>
            </div>

            <div className="md:col-span-2">
              <Button type="submit" loading={saving} disabled={uploading}>
                {saving ? t("profileSaving") : t("profileSave")}
              </Button>
            </div>
          </form>

          <dl className="grid grid-cols-1 gap-4 border-t border-line pt-6 text-sm md:grid-cols-3">
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {t("labelName")}
              </dt>
              <dd className="mt-1 font-medium text-fg">{profile?.name ?? "..."}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {t("labelEmail")}
              </dt>
              <dd className="mt-1 font-medium text-fg">{profile?.email ?? "..."}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {t("labelJoined")}
              </dt>
              <dd className="mt-1 font-mono font-medium tabular-nums text-fg">
                {profile ? formatDate(profile.createdAt) : "..."}
              </dd>
            </div>
          </dl>
        </div>
      </Reveal>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  delay,
}: {
  icon: any;
  label: string;
  value: number;
  delay: number;
}) {
  return (
    <Reveal direction="up" delay={delay}>
      <div className="card card-hover p-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-[2px] border border-bronze/35 bg-bronze/10 text-bronze">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="mt-4 font-mono text-3xl font-semibold tabular-nums text-fg">{value}</p>
        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
          {label}
        </p>
      </div>
    </Reveal>
  );
}

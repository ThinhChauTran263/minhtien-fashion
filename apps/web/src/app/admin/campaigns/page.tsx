"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  Check,
  ExternalLink,
  Pencil,
  RotateCcw,
  Sparkles,
  TicketPercent,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "@/lib/api";
import { AdminModal, AdminPageHeader, StatusPill } from "@/components/admin/admin-ui";
import { Button, Skeleton } from "@/components/ui";
import { cn } from "@/lib/utils";

const THEME_SWATCHES: Record<
  string,
  { light: string; dark: string; accent: string; group: "HOLIDAY" | "SEASON" }
> = {
  christmas: { light: "#F7F5F0", dark: "#0A0A0B", accent: "#A2803E", group: "HOLIDAY" },
  tet: { light: "#FAF6EF", dark: "#120B0B", accent: "#94221C", group: "HOLIDAY" },
  reunification: { light: "#FDF6F5", dark: "#16090A", accent: "#B81D24", group: "HOLIDAY" },
  valentine: { light: "#FAF6F6", dark: "#120D0F", accent: "#882C40", group: "HOLIDAY" },
  "womens-day": { light: "#FAF7F8", dark: "#120F11", accent: "#9C606C", group: "HOLIDAY" },
  "black-friday": { light: "#F4F4F5", dark: "#080809", accent: "#202024", group: "HOLIDAY" },
  spring: { light: "#F7F8F5", dark: "#0E100E", accent: "#62765C", group: "SEASON" },
  summer: { light: "#FAF7F2", dark: "#110F0D", accent: "#A2704C", group: "SEASON" },
  autumn: { light: "#FAF8F4", dark: "#0E0D0C", accent: "#8C7853", group: "SEASON" },
  winter: { light: "#F5F7FA", dark: "#0C0E12", accent: "#5C6878", group: "SEASON" },
  classic: { light: "#FFFFFF", dark: "#0A0A0B", accent: "#8C7853", group: "SEASON" },
};

const AMBIENT_LABELS: Record<string, string> = {
  none: "Tĩnh lặng Gallery",
  "snow-gold": "Tuyết vàng Champagne (Noël)",
  "petals-gold": "Cánh hoa vàng Tết",
  "stars-gold": "Sao vàng & Pháo hoa 30/4",
  "hearts-silk": "Ánh hồng lụa (Valentine)",
  "shimmer-noir": "Viền sáng Platinum Noir",
};

export default function AdminCampaignsPage() {
  const [loading, setLoading] = useState(true);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [activeCampaign, setActiveCampaign] = useState<any>(null);
  const [mode, setMode] = useState<"AUTO" | "MANUAL">("AUTO");
  const [resolvedBy, setResolvedBy] = useState<string>("calendar");
  const [switching, setSwitching] = useState(false);

  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({
    nameVi: "",
    nameEn: "",
    ribbonTextVi: "",
    ribbonTextEn: "",
    ribbonLink: "/products",
    curtainSubVi: "",
    curtainSubEn: "",
    heroOverlineVi: "",
    heroOverlineEn: "",
    voucherCode: "",
    ambientEffect: "none",
    startsAt: "",
    endsAt: "",
    isActive: true,
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getShowcaseOverview();
      const d = res.data?.data;
      setCampaigns(d?.campaigns || []);
      setActiveCampaign(d?.activeCampaign || null);
      setMode(d?.campaignMode === "MANUAL" ? "MANUAL" : "AUTO");
      setResolvedBy(d?.campaignResolvedBy || "calendar");
    } catch {
      toast.error("Không tải được cấu hình chiến dịch");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const activateAutoMode = async () => {
    setSwitching(true);
    try {
      const res = await adminApi.setCampaignMode({ mode: "AUTO" });
      const d = res.data?.data;
      setMode("AUTO");
      setActiveCampaign(d?.campaign || null);
      setResolvedBy(d?.resolvedBy || "calendar");
      toast.success("Đã bật chế độ Tự động theo Lịch lễ hội & 4 Mùa");
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Không đổi được chế độ");
    } finally {
      setSwitching(false);
    }
  };

  const activateManualPreset = async (slug: string, name: string) => {
    setSwitching(true);
    try {
      const res = await adminApi.setCampaignMode({ mode: "MANUAL", overrideSlug: slug });
      const d = res.data?.data;
      setMode("MANUAL");
      setActiveCampaign(d?.campaign || null);
      setResolvedBy("manual");
      toast.success(`Đã kích hoạt giao diện "${name}" lên toàn bộ Storefront!`);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Không kích hoạt được");
    } finally {
      setSwitching(false);
    }
  };

  const openEdit = (c: any) => {
    setEditing(c);
    setForm({
      nameVi: c.nameVi || "",
      nameEn: c.nameEn || "",
      ribbonTextVi: c.ribbonTextVi || "",
      ribbonTextEn: c.ribbonTextEn || "",
      ribbonLink: c.ribbonLink || "/products",
      curtainSubVi: c.curtainSubVi || "",
      curtainSubEn: c.curtainSubEn || "",
      heroOverlineVi: c.heroOverlineVi || "",
      heroOverlineEn: c.heroOverlineEn || "",
      voucherCode: c.voucherCode || "",
      ambientEffect: c.ambientEffect || "none",
      startsAt: c.startsAt ? String(c.startsAt).slice(0, 16) : "",
      endsAt: c.endsAt ? String(c.endsAt).slice(0, 16) : "",
      isActive: Boolean(c.isActive),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await adminApi.updateCampaign(editing.id, {
        ...form,
        voucherCode: form.voucherCode.trim().toUpperCase() || null,
        startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
        endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null,
      });
      toast.success("Đã cập nhật chiến dịch");
      setEditing(null);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Cập nhật thất bại");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="DIOR / LV / GUCCI PLAYBOOK"
        title="Chiến dịch Lễ hội & 4 Mùa"
        subtitle="Tự động chuyển bảng màu Luxury Accent, hiệu ứng không gian tinh tế, ruy-băng sự kiện & mã ưu đãi theo lịch lễ hội Việt Nam (Tết, 30/4 – 1/5, Giáng Sinh, Valentine, 8/3, Black Friday) và 4 mùa Xuân – Hạ – Thu – Đông."
        actions={
          <Link
            href="/"
            target="_blank"
            className="btn-secondary inline-flex min-h-[42px] items-center gap-1.5 px-4 text-xs"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Xem trực tiếp trên Web
          </Link>
        }
      />

      {/* Active Live Campaign Control Bar */}
      <div className="grid grid-cols-1 gap-4 rounded-[2px] border border-bronze/40 bg-surface p-5 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles className="h-4 w-4 text-bronze" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-bronze">
              ĐANG HIỂN THỊ TRÊN STOREFRONT
            </span>
            <StatusPill tone={mode === "AUTO" ? "emerald" : "amber"}>
              {mode === "AUTO"
                ? `Tự động (${resolvedBy === "scheduled" ? "Theo lịch hẹn" : "Theo ngày"})`
                : "Kích hoạt thủ công (Override)"}
            </StatusPill>
          </div>
          <h2 className="mt-2 font-display text-2xl font-medium text-fg">
            {activeCampaign?.nameVi || "Maison Classic"}
          </h2>
          <p className="mt-1 text-xs text-fg-secondary">
            {activeCampaign?.ribbonTextVi || "Không có dải thông báo"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <button
            type="button"
            disabled={switching}
            onClick={() => activateManualPreset("classic", "Maison Classic · Nguyên Bản")}
            className={cn(
              "inline-flex min-h-[42px] items-center gap-2 rounded-[2px] border px-4 font-mono text-xs uppercase tracking-[0.14em] transition-colors",
              mode === "MANUAL" && activeCampaign?.slug === "classic"
                ? "border-cta bg-cta text-cta-fg"
                : "border-line bg-elevated text-fg hover:border-line-strong"
            )}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Về Giao Diện Mặc Định (Classic)
          </button>
          <button
            type="button"
            disabled={switching}
            onClick={activateAutoMode}
            className={cn(
              "inline-flex min-h-[42px] items-center gap-2 rounded-[2px] border px-4 font-mono text-xs uppercase tracking-[0.14em] transition-colors",
              mode === "AUTO"
                ? "border-cta bg-cta text-cta-fg"
                : "border-line bg-elevated text-fg hover:border-line-strong"
            )}
          >
            <CalendarClock className="h-4 w-4" />
            Chế độ Tự động (AUTO)
          </button>
        </div>
      </div>

      {/* Presets Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-52 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((c) => {
            const swatch = THEME_SWATCHES[c.themeKey] || THEME_SWATCHES.classic;
            const isCurrent = activeCampaign?.slug === c.slug;
            return (
              <div
                key={c.id}
                className={cn(
                  "flex flex-col justify-between rounded-[2px] border bg-surface p-5 transition-colors",
                  isCurrent ? "border-bronze ring-1 ring-bronze/35" : "border-line"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg-muted">
                      {swatch.group === "HOLIDAY" ? "Lễ Hội Lớn" : "4 Mùa / Chủ Đề"}
                    </span>
                    <div className="flex items-center gap-1.5" title="Bảng màu Accent">
                      <span
                        className="h-4 w-4 rounded-full border border-line"
                        style={{ backgroundColor: swatch.light }}
                      />
                      <span
                        className="h-4 w-4 rounded-full border border-line"
                        style={{ backgroundColor: swatch.accent }}
                      />
                      <span
                        className="h-4 w-4 rounded-full border border-line"
                        style={{ backgroundColor: swatch.dark }}
                      />
                    </div>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-medium text-fg">
                    {c.nameVi}
                  </h3>
                  <p className="text-xs italic text-fg-muted">{c.nameEn}</p>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-fg-secondary">
                    {c.ribbonTextVi}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-[2px] border border-line bg-elevated px-2 py-0.5 font-mono text-[10px] text-fg-secondary">
                      <Wand2 className="h-3 w-3 text-bronze" />
                      {AMBIENT_LABELS[c.ambientEffect] || c.ambientEffect}
                    </span>
                    {c.voucherCode && (
                      <span className="inline-flex items-center gap-1 rounded-[2px] border border-bronze/40 bg-bronze/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-bronze">
                        <TicketPercent className="h-3 w-3" />
                        {c.voucherCode}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-3.5">
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    className="btn-ghost inline-flex min-h-[38px] items-center gap-1.5 px-2.5 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Tùy chỉnh
                  </button>

                  {isCurrent && mode === "MANUAL" ? (
                    <span className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] bg-bronze/15 px-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-bronze">
                      <Check className="h-3.5 w-3.5" />
                      Đang bật
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={switching}
                      onClick={() => activateManualPreset(c.slug, c.nameVi)}
                      className="btn-primary min-h-[38px] px-3.5 text-[11px]"
                    >
                      Kích hoạt ngay
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Campaign Modal */}
      <AdminModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Tùy chỉnh chiến dịch · ${editing?.nameVi || ""}`}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Tên chiến dịch (VI)</label>
              <input
                value={form.nameVi}
                onChange={(e) => setForm({ ...form, nameVi: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Campaign Name (EN)</label>
              <input
                value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                className="input"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-fg-secondary">
              Dải thông báo đầu trang (VI)
            </label>
            <input
              value={form.ribbonTextVi}
              onChange={(e) => setForm({ ...form, ribbonTextVi: e.target.value })}
              className="input text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">
              Top Announcement Ribbon (EN)
            </label>
            <input
              value={form.ribbonTextEn}
              onChange={(e) => setForm({ ...form, ribbonTextEn: e.target.value })}
              className="input text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">
                Mã Voucher gắn kèm (Copy 1 chạm)
              </label>
              <input
                value={form.voucherCode}
                onChange={(e) => setForm({ ...form, voucherCode: e.target.value })}
                placeholder="VD: MTF10, TET2026"
                className="input uppercase text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Hiệu ứng không gian</label>
              <select
                value={form.ambientEffect}
                onChange={(e) => setForm({ ...form, ambientEffect: e.target.value })}
                className="input text-xs"
              >
                {Object.entries(AMBIENT_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Dòng phụ cửa chào (VI)</label>
              <input
                value={form.curtainSubVi}
                onChange={(e) => setForm({ ...form, curtainSubVi: e.target.value })}
                className="input text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Curtain Subtitle (EN)</label>
              <input
                value={form.curtainSubEn}
                onChange={(e) => setForm({ ...form, curtainSubEn: e.target.value })}
                className="input text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Hẹn giờ bắt đầu (tùy chọn)</label>
              <input
                type="datetime-local"
                value={form.startsAt}
                onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
                className="input text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Hẹn giờ kết thúc</label>
              <input
                type="datetime-local"
                value={form.endsAt}
                onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
                className="input text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
              Huỷ
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu chiến dịch"}
            </Button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}

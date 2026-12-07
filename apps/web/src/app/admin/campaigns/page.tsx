"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  CalendarClock,
  Check,
  ExternalLink,
  Music,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Sparkles,
  TicketPercent,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { adminApi, uploadApi } from "@/lib/api";
import { AdminModal, AdminPageHeader, StatusPill } from "@/components/admin/admin-ui";
import { Button, Skeleton } from "@/components/ui";
import { cn } from "@/lib/utils";
import type {
  CampaignAudioConfigDTO,
  CampaignThemeKey,
  CustomAudioTrackDTO,
} from "@/components/campaign-provider";
import { broadcastCampaignChange } from "@/components/campaign-provider";
import { resolveThemePlaylist, THEME_AUDIO_PLAYLISTS } from "@/lib/festive-audio";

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
  const [audioPlaylists, setAudioPlaylists] = useState<Record<string, CampaignAudioConfigDTO>>({});
  const [activeCampaign, setActiveCampaign] = useState<any>(null);
  const [mode, setMode] = useState<"AUTO" | "MANUAL">("AUTO");
  const [resolvedBy, setResolvedBy] = useState<string>("calendar");
  const [switching, setSwitching] = useState(false);

  // Audio Playlist Manager Modal state
  const [audioModalCampaign, setAudioModalCampaign] = useState<any>(null);
  const [audioDraft, setAudioDraft] = useState<CampaignAudioConfigDTO>({ mode: "append", tracks: [] });
  const [trackTitleInput, setTrackTitleInput] = useState("");
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [savingAudio, setSavingAudio] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioFileInputRef = useRef<HTMLInputElement | null>(null);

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
      setAudioPlaylists(d?.audioPlaylists || {});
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
      broadcastCampaignChange(d?.campaign);
      toast.success("Đã bật chế độ Tự động — mọi khách đang xem web sẽ tự đổi giao diện ngay!");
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
      broadcastCampaignChange(d?.campaign);
      toast.success(`Đã kích hoạt "${name}" — toàn bộ web đang mở tự chuyển giao diện ngay không cần tải lại!`);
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

  const stopPreviewAudio = useCallback(() => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current = null;
    }
    setPreviewUrl(null);
  }, []);

  useEffect(() => {
    return () => {
      stopPreviewAudio();
    };
  }, [stopPreviewAudio]);

  const togglePreviewTrack = (url: string) => {
    if (previewUrl === url && previewAudioRef.current) {
      stopPreviewAudio();
      return;
    }
    stopPreviewAudio();
    const audio = new Audio(url);
    audio.volume = 0.5;
    audio.onended = () => setPreviewUrl(null);
    audio.onerror = () => {
      toast.error("Không phát thử được file nhạc này");
      setPreviewUrl(null);
    };
    previewAudioRef.current = audio;
    setPreviewUrl(url);
    audio.play().catch(() => setPreviewUrl(null));
  };

  const openAudioModal = (c: any) => {
    stopPreviewAudio();
    const existing = audioPlaylists[c.themeKey] || { mode: "append", tracks: [] };
    setAudioModalCampaign(c);
    setAudioDraft({
      mode: existing.mode || "append",
      tracks: [...(existing.tracks || [])],
    });
    setTrackTitleInput("");
  };

  const closeAudioModal = () => {
    stopPreviewAudio();
    setAudioModalCampaign(null);
  };

  const persistAudioDraft = async (themeKey: string, nextDraft: CampaignAudioConfigDTO) => {
    setSavingAudio(true);
    try {
      await adminApi.updateCampaignAudio(themeKey, nextDraft);
      setAudioPlaylists((prev) => ({ ...prev, [themeKey]: nextDraft }));
      return true;
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Không lưu được playlist nhạc");
      return false;
    } finally {
      setSavingAudio(false);
    }
  };

  const handleAudioFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !audioModalCampaign) return;
    if (file.size > 20 * 1024 * 1024) {
      toast.error("File nhạc tối đa 20 MB");
      return;
    }
    setUploadingAudio(true);
    try {
      const res = await uploadApi.uploadAudio(file, audioModalCampaign.themeKey);
      const uploaded = res.data?.data;
      const cleanName =
        trackTitleInput.trim() ||
        file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim().slice(0, 80) ||
        "Custom Track";
      const newTrack: CustomAudioTrackDTO = {
        id: `trk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        title: cleanName,
        url: uploaded.url,
        filename: uploaded.filename,
        size: uploaded.size,
        uploadedAt: new Date().toISOString(),
      };
      const nextDraft: CampaignAudioConfigDTO = {
        ...audioDraft,
        tracks: [...audioDraft.tracks, newTrack],
      };
      setAudioDraft(nextDraft);
      setTrackTitleInput("");
      const ok = await persistAudioDraft(audioModalCampaign.themeKey, nextDraft);
      if (ok) {
        toast.success(`Đã tải lên "${cleanName}" vào playlist ${audioModalCampaign.nameVi}`);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Tải file nhạc thất bại (hỗ trợ MP3, OGG, M4A, WAV)");
    } finally {
      setUploadingAudio(false);
    }
  };

  const handleDeleteCustomTrack = async (track: CustomAudioTrackDTO) => {
    if (!audioModalCampaign) return;
    if (previewUrl === track.url) stopPreviewAudio();
    const nextDraft: CampaignAudioConfigDTO = {
      ...audioDraft,
      tracks: audioDraft.tracks.filter((t) => t.id !== track.id),
    };
    setAudioDraft(nextDraft);
    const ok = await persistAudioDraft(audioModalCampaign.themeKey, nextDraft);
    if (track.filename) {
      uploadApi.deleteAudio(track.filename).catch(() => {});
    }
    if (ok) toast.success(`Đã gỡ "${track.title}" khỏi playlist`);
  };

  const handleMoveCustomTrack = async (idx: number, dir: -1 | 1) => {
    if (!audioModalCampaign) return;
    const target = idx + dir;
    if (target < 0 || target >= audioDraft.tracks.length) return;
    const nextTracks = [...audioDraft.tracks];
    const [moved] = nextTracks.splice(idx, 1);
    nextTracks.splice(target, 0, moved);
    const nextDraft: CampaignAudioConfigDTO = { ...audioDraft, tracks: nextTracks };
    setAudioDraft(nextDraft);
    await persistAudioDraft(audioModalCampaign.themeKey, nextDraft);
  };

  const handleChangeAudioMode = async (nextMode: "append" | "prepend" | "replace") => {
    if (!audioModalCampaign) return;
    const nextDraft: CampaignAudioConfigDTO = { ...audioDraft, mode: nextMode };
    setAudioDraft(nextDraft);
    const ok = await persistAudioDraft(audioModalCampaign.themeKey, nextDraft);
    if (ok) toast.success("Đã cập nhật thứ tự phát nhạc");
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
                    {c.themeKey !== "classic" && (() => {
                      const defCount = (THEME_AUDIO_PLAYLISTS[c.themeKey as CampaignThemeKey] || []).length;
                      const customCount = (audioPlaylists[c.themeKey]?.tracks || []).length;
                      return (
                        <span className="inline-flex items-center gap-1 rounded-[2px] border border-line bg-elevated px-2 py-0.5 font-mono text-[10px] text-fg-secondary">
                          <Music className="h-3 w-3 text-bronze" />
                          {customCount > 0 ? `${defCount} mặc định + ${customCount} tự tải` : `${defCount} bài nhạc`}
                        </span>
                      );
                    })()}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-3.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="btn-ghost inline-flex min-h-[38px] items-center gap-1.5 px-2.5 text-xs"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Tùy chỉnh
                    </button>
                    {c.themeKey !== "classic" && (
                      <button
                        type="button"
                        onClick={() => openAudioModal(c)}
                        data-testid={`campaign-audio-btn-${c.themeKey}`}
                        className="btn-ghost inline-flex min-h-[38px] items-center gap-1.5 px-2.5 text-xs text-bronze hover:text-fg"
                      >
                        <Music className="h-3.5 w-3.5" />
                        Nhạc nền
                      </button>
                    )}
                  </div>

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

      {/* Audio Playlist & Custom MP3 Upload Modal */}
      <AdminModal
        open={Boolean(audioModalCampaign)}
        onClose={closeAudioModal}
        title={`Playlist Nhạc Nền · ${audioModalCampaign?.nameVi || ""}`}
      >
        {audioModalCampaign && (() => {
          const themeKey = audioModalCampaign.themeKey as CampaignThemeKey;
          const defaultTracks = THEME_AUDIO_PLAYLISTS[themeKey] || [];
          const effectivePlaylist = resolveThemePlaylist(themeKey, audioDraft);
          return (
            <div className="space-y-4">
              {/* Upload custom licensed MP3/OGG/M4A/WAV */}
              <div className="rounded-[2px] border border-bronze/35 bg-elevated/60 p-3.5 space-y-3">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-bronze">
                    Tải lên file nhạc riêng (MP3 / OGG / M4A / WAV · tối đa 20MB)
                  </p>
                  <p className="mt-1 text-xs text-fg-secondary">
                    Bạn có thể tải lên các bản nhạc đã mua bản quyền (ví dụ{" "}
                    <span className="font-medium text-fg">Last Christmas.mp3</span>,{" "}
                    <span className="font-medium text-fg">Happy New Year.mp3</span>...) để tự động phát nối tiếp trên Storefront.
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    value={trackTitleInput}
                    onChange={(e) => setTrackTitleInput(e.target.value)}
                    placeholder="Tên bài hiển thị (để trống sẽ tự lấy theo tên file)"
                    className="input flex-1 text-xs"
                  />
                  <input
                    ref={audioFileInputRef}
                    type="file"
                    accept=".mp3,.ogg,.oga,.m4a,.wav,audio/mpeg,audio/ogg,audio/mp4,audio/wav"
                    onChange={handleAudioFileChange}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    disabled={uploadingAudio || savingAudio}
                    onClick={() => audioFileInputRef.current?.click()}
                    className="inline-flex shrink-0 items-center gap-1.5 text-xs"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingAudio ? "Đang tải lên..." : "Chọn file nhạc"}
                  </Button>
                </div>
              </div>

              {/* Playback order mode */}
              <div>
                <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
                  Chế độ ghép Playlist trên Storefront
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(
                    [
                      {
                        id: "append",
                        label: "Phát sau nhạc mặc định",
                        hint: "Hết nhạc mặc định → nối tiếp bài tự tải",
                      },
                      {
                        id: "prepend",
                        label: "Ưu tiên phát đầu tiên",
                        hint: "Phát bài tự tải trước → rồi tới mặc định",
                      },
                      {
                        id: "replace",
                        label: "Chỉ phát nhạc tự tải",
                        hint: "Thay hoàn toàn danh sách mặc định",
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={savingAudio}
                      onClick={() => handleChangeAudioMode(opt.id)}
                      className={cn(
                        "rounded-[2px] border p-2.5 text-left transition-colors",
                        audioDraft.mode === opt.id
                          ? "border-bronze bg-bronze/10 text-fg"
                          : "border-line bg-surface text-fg-secondary hover:border-line-strong"
                      )}
                    >
                      <p className="text-xs font-medium text-fg">{opt.label}</p>
                      <p className="mt-0.5 text-[11px] text-fg-muted">{opt.hint}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Uploaded custom tracks */}
              <div>
                <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
                  Nhạc bạn đã tải lên ({audioDraft.tracks.length})
                </p>
                {audioDraft.tracks.length === 0 ? (
                  <div className="rounded-[2px] border border-dashed border-line px-3 py-3 text-center text-xs text-fg-muted">
                    Chưa có file nhạc tự tải lên cho giao diện này.
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {audioDraft.tracks.map((track, idx) => {
                      const isPrev = previewUrl === track.url;
                      return (
                        <div
                          key={track.id}
                          className="flex items-center justify-between gap-2 rounded-[2px] border border-bronze/30 bg-surface px-3 py-2"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => togglePreviewTrack(track.url)}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-bronze/40 bg-bronze/10 text-bronze hover:bg-bronze/20"
                              title={isPrev ? "Dừng nghe thử" : "Nghe thử"}
                            >
                              {isPrev ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                            </button>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-fg">{track.title}</p>
                              <p className="font-mono text-[10px] text-fg-muted">
                                {track.size ? `${(track.size / 1048576).toFixed(2)} MB · ` : ""}
                                Tự tải lên
                              </p>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0 || savingAudio}
                              onClick={() => handleMoveCustomTrack(idx, -1)}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-line text-fg-muted hover:text-fg disabled:opacity-35"
                              title="Đưa lên trước"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === audioDraft.tracks.length - 1 || savingAudio}
                              onClick={() => handleMoveCustomTrack(idx, 1)}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-line text-fg-muted hover:text-fg disabled:opacity-35"
                              title="Đưa xuống sau"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={savingAudio}
                              onClick={() => handleDeleteCustomTrack(track)}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-line text-danger hover:bg-danger/10"
                              title="Xóa bài nhạc"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Effective final playback order preview */}
              <div className="rounded-[2px] border border-line bg-surface p-3">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
                  Thứ tự phát thực tế trên Web ({effectivePlaylist.length} bài · tự chuyển khi hết bài)
                </p>
                <div className="space-y-1.5">
                  {effectivePlaylist.map((t, i) => {
                    const isPrev = previewUrl === t.src;
                    return (
                      <div key={`${t.src}-${i}`} className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="w-4 font-mono text-[10px] text-fg-muted">{i + 1}.</span>
                          <span className="truncate text-fg">{t.labelVi}</span>
                          {t.isCustom && (
                            <span className="rounded-[2px] bg-bronze/15 px-1.5 py-0.5 font-mono text-[9px] uppercase text-bronze">
                              Tự tải
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => togglePreviewTrack(t.src)}
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line text-fg-secondary hover:border-bronze hover:text-bronze"
                          title={isPrev ? "Dừng nghe thử" : "Nghe thử"}
                        >
                          {isPrev ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                        </button>
                      </div>
                    );
                  })}
                  {defaultTracks.length === 0 && effectivePlaylist.length === 0 && (
                    <p className="text-xs text-fg-muted">Giao diện này không có nhạc mặc định.</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <Button type="button" onClick={closeAudioModal}>
                  Đóng
                </Button>
              </div>
            </div>
          );
        })()}
      </AdminModal>
    </div>
  );
}

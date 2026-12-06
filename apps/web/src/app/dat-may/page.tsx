"use client";

import { useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  Clock,
  Ruler,
  Scissors,
  Sparkles,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";
import { tailoringApi } from "@/lib/api";
import { FABRIC_MACROS, MEDIA_DAYLIGHT } from "@/lib/catalog-media";
import { useTheme } from "@/components/theme-provider";
import type { MonogramConfig } from "@/stores/cart-store";
import { cn } from "@/lib/utils";
import { Reveal, ClipReveal } from "@/components/motion/reveal";

const MONOGRAM_FONTS: {
  id: MonogramConfig["font"];
  label: string;
  className: string;
}[] = [
  { id: "serif", label: "Couture Serif", className: "font-display italic" },
  {
    id: "classic",
    label: "Maison Classic",
    className: "font-display tracking-[0.22em]",
  },
  { id: "mono", label: "Atelier Mono", className: "font-mono tracking-[0.24em]" },
];

const THREAD_COLORS: { name: string; hex: string }[] = [
  { name: "Đồng Cổ", hex: "#8C7853" },
  { name: "Trắng Ngà", hex: "#F7F5F0" },
  { name: "Xanh Đêm", hex: "#1F3152" },
  { name: "Đen Tuyền", hex: "#0A0A0B" },
  { name: "Đỏ Rượu", hex: "#6B1D24" },
];

const PLACEMENTS: {
  id: MonogramConfig["placement"];
  vi: string;
  en: string;
}[] = [
  { id: "chest", vi: "Ngực trái", en: "Left Chest" },
  { id: "cuff", vi: "Cổ tay áo", en: "Sleeve Cuff" },
  { id: "collar", vi: "Gáy cổ", en: "Back Collar" },
];

function sanitizeInitials(raw: string): string {
  return raw
    .replace(/[^A-Za-zÀ-ỹ.\s]/g, "")
    .slice(0, 4)
    .toUpperCase();
}

export default function TailoringPage() {
  const t = useTranslations("tailoring");
  const isEn = useLocale() === "en";
  const { theme } = useTheme();

  const [form, setForm] = useState({
    requestType: "CUSTOM" as "CUSTOM" | "BULK",
    name: "",
    phone: "",
    email: "",
    company: "",
    quantity: "",
    requirements: "",
  });
  const [selectedFabric, setSelectedFabric] = useState<string | null>(null);
  const [monogramEnabled, setMonogramEnabled] = useState(false);
  const [monogram, setMonogram] = useState<MonogramConfig>({
    text: "M.T",
    font: "serif",
    colorName: THREAD_COLORS[0].name,
    colorHex: THREAD_COLORS[0].hex,
    placement: "chest",
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFabricSelect = (fabricName: string, gsm: string) => {
    setSelectedFabric(fabricName);
    const note = `${fabricName} (${gsm})`;
    setForm((prev) => {
      if (prev.requirements.includes(fabricName)) return prev;
      return {
        ...prev,
        requirements: prev.requirements
          ? `${prev.requirements.trim()}\n• ${isEn ? "Preferred fabric" : "Chất liệu đề xuất"}: ${note}`
          : `${isEn ? "Preferred fabric" : "Chất liệu đề xuất"}: ${note}\n`,
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^0\d{9}$/.test(form.phone.trim())) {
      toast.error(t("phoneInvalid"));
      return;
    }

    const cleanInitials = sanitizeInitials(monogram.text).trim();
    const activeFont =
      MONOGRAM_FONTS.find((f) => f.id === monogram.font)?.label ?? monogram.font;
    const activePlacement =
      PLACEMENTS.find((p) => p.id === monogram.placement)?.vi ??
      monogram.placement;

    const baseRequirements = form.requirements.trim();
    const monogramNote =
      monogramEnabled && cleanInitials
        ? `\n[Atelier Monogram] Chữ ký: "${cleanInitials}" · Vị trí: ${activePlacement} · Kiểu chữ: ${activeFont} · Chỉ: ${monogram.colorName}`
        : "";

    setSubmitting(true);
    try {
      await tailoringApi.create({
        name: form.name.trim(),
        phone: form.phone.trim(),
        requestType: form.requestType,
        email: form.email.trim() || undefined,
        company: form.company.trim() || undefined,
        quantity: form.quantity ? Number(form.quantity) : undefined,
        requirements: `${baseRequirements}${monogramNote}`.trim(),
      });
      setDone(true);
      toast.success(t("success"));
    } catch (err: any) {
      toast.error(err.response?.data?.error || t("error"));
    } finally {
      setSubmitting(false);
    }
  };

  const benefits = [
    { icon: Ruler, title: t("benefit1Title"), text: t("benefit1Text") },
    { icon: Sparkles, title: t("benefit2Title"), text: t("benefit2Text") },
    { icon: Clock, title: t("benefit3Title"), text: t("benefit3Text") },
  ];

  const heroImg =
    theme === "dark" ? "/media/lookbook-2.png" : MEDIA_DAYLIGHT.savoirFaire;
  const activeSwatch =
    FABRIC_MACROS.find((f) => f.name === selectedFabric) ?? FABRIC_MACROS[0];
  const activeFontClass =
    MONOGRAM_FONTS.find((f) => f.id === monogram.font)?.className ??
    "font-display italic";
  const activePlacementLabel =
    PLACEMENTS.find((p) => p.id === monogram.placement)?.[isEn ? "en" : "vi"] ??
    "";

  return (
    <div className="container-page py-10 md:py-14">
      {/* Parisian Maison Savoir-Faire Hero */}
      <section className="grid grid-cols-1 items-center gap-8 border-b border-line pb-10 lg:grid-cols-[1.15fr_0.85fr] lg:pb-12">
        <Reveal>
          <div className="inline-flex items-center gap-2 rounded-[2px] border border-bronze/40 bg-bronze/10 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-bronze">
            <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
            {t("overline")}
          </div>
          <h1 className="mt-5 font-display text-4xl font-medium leading-tight text-fg md:text-5xl">
            {t("title")}
          </h1>
          <p className="mt-4 max-w-xl text-body-lg text-fg-secondary">
            {t("subtitle")}
          </p>
        </Reveal>

        <ClipReveal>
          <div className="relative aspect-[16/10] overflow-hidden rounded-[2px] border border-line bg-elevated">
            <Image
              src={heroImg}
              alt={t("title")}
              fill
              priority
              className="object-cover"
              sizes="(min-width: 1024px) 42vw, 100vw"
            />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-[2px] border border-line bg-surface/90 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-fg backdrop-blur-md">
              <span>SAVOIR-FAIRE · SAIGON</span>
              <span className="text-bronze">BESPOKE & B2B</span>
            </div>
          </div>
        </ClipReveal>
      </section>

      <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-[0.95fr_1.15fr]">
        {/* Left: Atelier benefits + interactive fabric library */}
        <div className="space-y-8">
          <Reveal>
            <h2 className="font-display text-2xl font-medium text-fg">
              {t("whyTitle")}
            </h2>
            <div className="mt-5 space-y-4">
              {benefits.map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.title}
                    className="flex gap-4 rounded-[2px] border border-line bg-surface p-5"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-bronze/35 bg-bronze/10 text-bronze">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-fg">{b.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-fg-secondary">{b.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>

          {/* Interactive Fabric Swatches */}
          <Reveal delay={0.08}>
            <div className="rounded-[2px] border border-line bg-surface p-5">
              <p className="overline-text">
                {isEn ? "ATELIER FABRIC LIBRARY" : "THƯ VIỆN CHẤT LIỆU"}
              </p>
              <p className="mt-1 text-xs text-fg-secondary">
                {isEn
                  ? "Tap a fabric swatch to attach it directly to your brief."
                  : "Chạm để đính kèm chất liệu vào yêu cầu đặt may của bạn."}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {FABRIC_MACROS.map((fab) => {
                  const active = selectedFabric === fab.name;
                  return (
                    <button
                      key={fab.id}
                      type="button"
                      onClick={() => handleFabricSelect(fab.name, fab.gsm)}
                      className={cn(
                        "flex min-h-[56px] items-center gap-3 rounded-[2px] border p-2.5 text-left transition-colors",
                        active
                          ? "border-line-strong bg-elevated"
                          : "border-line bg-canvas hover:border-line-strong"
                      )}
                    >
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-[2px] border border-line">
                        <Image
                          src={fab.image}
                          alt={fab.name}
                          fill
                          className="object-cover"
                          sizes="40px"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-fg">
                          {fab.name}
                        </p>
                        <p className="font-mono text-[10px] text-bronze">{fab.gsm}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right: Configurator Form */}
        <Reveal delay={0.06}>
          <div className="rounded-[2px] border border-line bg-surface p-6 md:p-8">
            {done ? (
              <div className="flex flex-col items-center py-12 text-center">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-success/30 bg-success-light text-success">
                  <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                </div>
                <p className="overline-text">ATELIER BRIEF RECEIVED</p>
                <h2 className="mt-2 font-display text-3xl font-medium text-fg">
                  {t("thankTitle")}
                </h2>
                <p className="mt-2 max-w-sm text-sm text-fg-secondary">{t("thankText")}</p>
                <button
                  type="button"
                  onClick={() => {
                    setDone(false);
                    setSelectedFabric(null);
                    setMonogramEnabled(false);
                    setForm({
                      requestType: "CUSTOM",
                      name: "",
                      phone: "",
                      email: "",
                      company: "",
                      quantity: "",
                      requirements: "",
                    });
                  }}
                  className="btn-outline mt-7"
                >
                  {t("sendAnother")}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <p className="overline-text">
                    {isEn ? "BESPOKE BRIEF" : "CẤU HÌNH ĐƠN MAY"}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-medium text-fg">
                    {t("formTitle")}
                  </h2>
                </div>

                {/* Mode Toggle: CUSTOM vs BULK */}
                <div
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                  role="radiogroup"
                  aria-label={t("formTitle")}
                >
                  <label
                    className={cn(
                      "flex min-h-[64px] cursor-pointer gap-3 rounded-[2px] border p-4 transition-colors",
                      form.requestType === "CUSTOM"
                        ? "border-line-strong bg-elevated"
                        : "border-line bg-canvas hover:border-line-strong"
                    )}
                  >
                    <input
                      type="radio"
                      name="requestType"
                      value="CUSTOM"
                      checked={form.requestType === "CUSTOM"}
                      onChange={handleChange}
                      className="mt-1 h-4 w-4 accent-bronze"
                    />
                    <span>
                      <span className="flex items-center gap-1.5 font-semibold text-fg">
                        <Scissors className="h-4 w-4 text-bronze" aria-hidden="true" />
                        {t("typeCustomTitle")}
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-fg-secondary">
                        {t("typeCustomText")}
                      </span>
                    </span>
                  </label>

                  <label
                    className={cn(
                      "flex min-h-[64px] cursor-pointer gap-3 rounded-[2px] border p-4 transition-colors",
                      form.requestType === "BULK"
                        ? "border-line-strong bg-elevated"
                        : "border-line bg-canvas hover:border-line-strong"
                    )}
                  >
                    <input
                      type="radio"
                      name="requestType"
                      value="BULK"
                      checked={form.requestType === "BULK"}
                      onChange={handleChange}
                      className="mt-1 h-4 w-4 accent-bronze"
                    />
                    <span>
                      <span className="flex items-center gap-1.5 font-semibold text-fg">
                        <Users className="h-4 w-4 text-bronze" aria-hidden="true" />
                        {t("typeBulkTitle")}
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-fg-secondary">
                        {t("typeBulkText")}
                      </span>
                    </span>
                  </label>
                </div>

                {form.requestType === "BULK" && (
                  <div className="grid grid-cols-1 gap-4 rounded-[2px] border border-line-strong bg-elevated p-4 sm:grid-cols-2 animate-fade-in">
                    <label className="block text-sm">
                      <span className="mb-1.5 block font-medium text-fg-secondary">
                        {t("company")}
                      </span>
                      <input
                        name="company"
                        value={form.company}
                        onChange={handleChange}
                        placeholder={t("companyPlaceholder")}
                        className="input"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="mb-1.5 block font-medium text-fg-secondary">
                        {t("quantity")}
                      </span>
                      <input
                        name="quantity"
                        type="number"
                        min={1}
                        max={100000}
                        value={form.quantity}
                        onChange={handleChange}
                        placeholder={t("quantityPlaceholder")}
                        className="input font-mono tabular-nums"
                      />
                    </label>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block text-sm">
                    <span className="mb-1.5 block font-medium text-fg-secondary">
                      {t("name")} <span className="text-bronze">*</span>
                    </span>
                    <input
                      name="name"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder={t("namePlaceholder")}
                      className="input"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="mb-1.5 block font-medium text-fg-secondary">
                      {t("phone")} <span className="text-bronze">*</span>
                    </span>
                    <input
                      name="phone"
                      required
                      value={form.phone}
                      onChange={handleChange}
                      placeholder={t("phonePlaceholder")}
                      className="input font-mono"
                      inputMode="tel"
                    />
                  </label>
                </div>

                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium text-fg-secondary">
                    {t("email")}
                  </span>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder={t("emailPlaceholder")}
                    className="input"
                  />
                </label>

                {/* Monogram Bespoke Studio Section */}
                <section className="rounded-[2px] border border-line bg-elevated p-4 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-bronze">
                        MONOGRAM BESPOKE
                      </p>
                      <h3 className="mt-0.5 font-display text-lg font-medium text-fg">
                        {isEn
                          ? "Personal Atelier Embroidery"
                          : "Thêu chữ ký cá nhân (Monogram Bespoke)"}
                      </h3>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={monogramEnabled}
                      data-testid="bespoke-monogram-toggle"
                      onClick={() => setMonogramEnabled((prev) => !prev)}
                      className={cn(
                        "min-h-[44px] rounded-[2px] border px-4 py-2 font-mono text-xs font-medium uppercase tracking-[0.14em] transition-colors",
                        monogramEnabled
                          ? "border-cta bg-cta text-cta-fg"
                          : "border-line-strong bg-surface text-fg-secondary hover:text-fg"
                      )}
                    >
                      {monogramEnabled
                        ? isEn
                          ? "Enabled"
                          : "Đang bật"
                        : isEn
                          ? "Add Monogram"
                          : "Thêm thêu tên"}
                    </button>
                  </div>

                  {monogramEnabled && (
                    <div className="grid grid-cols-1 gap-4 border-t border-line pt-4 sm:grid-cols-[1.15fr_0.85fr] animate-fade-in">
                      <div className="space-y-3.5">
                        <label className="block text-xs">
                          <span className="mb-1.5 block font-mono uppercase tracking-[0.14em] text-fg-secondary">
                            {isEn ? "Initials (max 4 chars)" : "Chữ ký (tối đa 4 ký tự)"}
                          </span>
                          <input
                            type="text"
                            maxLength={4}
                            value={monogram.text}
                            onChange={(e) =>
                              setMonogram((prev) => ({
                                ...prev,
                                text: sanitizeInitials(e.target.value),
                              }))
                            }
                            placeholder="VD: M.T"
                            data-testid="bespoke-monogram-input"
                            className="input font-mono uppercase tracking-[0.2em]"
                          />
                        </label>

                        <div>
                          <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-fg-secondary">
                            {isEn ? "Typography" : "Kiểu chữ thêu"}
                          </span>
                          <div className="grid grid-cols-3 gap-1.5">
                            {MONOGRAM_FONTS.map((f) => (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() =>
                                  setMonogram((prev) => ({ ...prev, font: f.id }))
                                }
                                className={cn(
                                  "min-h-[44px] rounded-[2px] border px-2 py-1.5 text-[11px] transition-colors",
                                  monogram.font === f.id
                                    ? "border-cta bg-cta text-cta-fg"
                                    : "border-line bg-surface text-fg-secondary hover:border-line-strong"
                                )}
                              >
                                {f.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-fg-secondary">
                            {isEn ? "Thread Color" : "Màu chỉ thêu"}:{" "}
                            <span className="text-fg">{monogram.colorName}</span>
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {THREAD_COLORS.map((c) => {
                              const active = monogram.colorHex === c.hex;
                              return (
                                <button
                                  key={c.hex}
                                  type="button"
                                  aria-label={c.name}
                                  title={c.name}
                                  onClick={() =>
                                    setMonogram((prev) => ({
                                      ...prev,
                                      colorName: c.name,
                                      colorHex: c.hex,
                                    }))
                                  }
                                  className={cn(
                                    "flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border transition-colors",
                                    active
                                      ? "border-cta bg-surface ring-1 ring-bronze"
                                      : "border-line bg-canvas hover:border-line-strong"
                                  )}
                                >
                                  <span
                                    className="h-5 w-5 rounded-full border border-line-strong"
                                    style={{ backgroundColor: c.hex }}
                                  />
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-fg-secondary">
                            {isEn ? "Placement" : "Vị trí thêu"}
                          </span>
                          <div className="grid grid-cols-3 gap-1.5">
                            {PLACEMENTS.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() =>
                                  setMonogram((prev) => ({ ...prev, placement: p.id }))
                                }
                                className={cn(
                                  "min-h-[44px] rounded-[2px] border px-2 py-1.5 text-[11px] transition-colors",
                                  monogram.placement === p.id
                                    ? "border-cta bg-cta text-cta-fg"
                                    : "border-line bg-surface text-fg-secondary hover:border-line-strong"
                                )}
                              >
                                {isEn ? p.en : p.vi}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Live Mini Embroidered Fabric Swatch Preview */}
                      <div
                        data-testid="bespoke-monogram-preview"
                        className="flex flex-col justify-between rounded-[2px] border border-line-strong bg-surface p-3"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-line bg-elevated">
                          <Image
                            src={activeSwatch.image}
                            alt={activeSwatch.name}
                            fill
                            className="object-cover opacity-85"
                            sizes="220px"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                            <div className="border border-dashed border-bronze/60 px-4 py-2 backdrop-blur-[1px]">
                              <span
                                className={cn(
                                  "block text-2xl font-medium drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]",
                                  activeFontClass
                                )}
                                style={{ color: monogram.colorHex }}
                              >
                                {monogram.text || "M.T"}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-2.5 space-y-1 font-mono text-[10px] text-fg-secondary">
                          <p className="truncate font-semibold uppercase tracking-[0.14em] text-fg">
                            {activeSwatch.name}
                          </p>
                          <p className="truncate">
                            {activePlacementLabel} · {monogram.colorName}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </section>

                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium text-fg-secondary">
                    {t("requirements")} <span className="text-bronze">*</span>
                  </span>
                  <textarea
                    name="requirements"
                    required
                    rows={5}
                    value={form.requirements}
                    onChange={handleChange}
                    placeholder={t("requirementsPlaceholder")}
                    className="input resize-y"
                  />
                </label>

                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  {submitting ? t("submitting") : t("submit")}
                </button>
                <p className="text-center text-xs text-fg-muted">{t("privacyNote")}</p>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </div>
  );
}

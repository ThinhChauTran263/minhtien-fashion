"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  Layers,
  Microscope,
  Pencil,
  Plus,
  RefreshCw,
  Scissors,
  Shirt,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { adminApi, uploadApi } from "@/lib/api";
import { AdminModal, AdminPageHeader, StatusPill } from "@/components/admin/admin-ui";
import { Button, Skeleton } from "@/components/ui";
import { cn } from "@/lib/utils";

type TabId = "rack" | "runway" | "fabrics";

interface ProductOption {
  id: string;
  slug: string;
  name: string;
  thumbnail: string;
  material?: string | null;
}

interface StudioStatus {
  cutoutEngine: string;
  aiTryOnEnabled: boolean;
  activeAiProvider: string | null;
  setupGuide: string;
  baseModels: Array<{
    id: string;
    nameVi: string;
    nameEn: string;
    previewUrl: string;
    category: "tops" | "bottoms" | "one-pieces";
  }>;
}

export default function AdminShowcasePage() {
  const [tab, setTab] = useState<TabId>("rack");
  const [loading, setLoading] = useState(true);
  const [rackSlots, setRackSlots] = useState<any[]>([]);
  const [runwayLooks, setRunwayLooks] = useState<any[]>([]);
  const [fabrics, setFabrics] = useState<any[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [studio, setStudio] = useState<StudioStatus | null>(null);

  // Rack modal state
  const [rackModalOpen, setRackModalOpen] = useState(false);
  const [editingRackId, setEditingRackId] = useState<string | null>(null);
  const [rackForm, setRackForm] = useState({
    productId: "",
    order: 0,
    lookCode: "N°01",
    watermark: "ATELIER",
    cutoutSrc: "",
    angledCutoutSrc: "",
    backAngledSrc: "",
    fabricSpec: "",
    fabricMacro: "/media/fabric-pique.png",
    isActive: true,
  });

  // Runway modal state
  const [runwayModalOpen, setRunwayModalOpen] = useState(false);
  const [editingRunwayId, setEditingRunwayId] = useState<string | null>(null);
  const [runwayForm, setRunwayForm] = useState({
    order: 0,
    lookNumber: "01",
    subtitleVi: "",
    subtitleEn: "",
    modelSrc: "/media/runway/look-01.webp",
    piece1ProductId: "",
    piece2ProductId: "",
    isActive: true,
  });
  const [selectedPoseId, setSelectedPoseId] = useState("maison-walk-01");
  const [runningStudio, setRunningStudio] = useState(false);

  // Fabric modal state
  const [fabricModalOpen, setFabricModalOpen] = useState(false);
  const [editingFabricId, setEditingFabricId] = useState<string | null>(null);
  const [fabricForm, setFabricForm] = useState({
    slug: "",
    order: 0,
    nameVi: "",
    nameEn: "",
    gsm: "220 GSM",
    specVi: "",
    specEn: "",
    descriptionVi: "",
    descriptionEn: "",
    weaveLabelVi: "",
    weaveLabelEn: "",
    image: "/media/fabric-pique.png",
    weaveDensity: 86,
    breathability: 90,
    structure: 88,
    isActive: true,
  });

  const [saving, setSaving] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getShowcaseOverview();
      const d = res.data?.data;
      setRackSlots(d?.rackSlots || []);
      setRunwayLooks(d?.runwayLooks || []);
      setFabrics(d?.fabrics || []);
      setProducts(d?.products || []);
      setStudio(d?.studio || null);
    } catch {
      toast.error("Không tải được dữ liệu Showroom CMS");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleUploadAsset = async (
    file: File,
    onUrl: (url: string) => void
  ) => {
    try {
      const res = await uploadApi.uploadImage(file);
      const url = res.data?.data?.url;
      if (url) {
        onUrl(url);
        toast.success("Đã tải ảnh lên thành công");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Tải ảnh thất bại");
    }
  };

  // === RACK HANDLERS ===
  const openRackCreate = () => {
    const nextNum = rackSlots.length + 1;
    const firstProd = products[0];
    setEditingRackId(null);
    setRackForm({
      productId: firstProd?.id || "",
      order: rackSlots.length,
      lookCode: `N°${String(nextNum).padStart(2, "0")}`,
      watermark: firstProd?.name.split(" ")[0]?.toUpperCase() || "ATELIER",
      cutoutSrc: "",
      angledCutoutSrc: "",
      backAngledSrc: "",
      fabricSpec: firstProd?.material || "",
      fabricMacro: "/media/fabric-pique.png",
      isActive: true,
    });
    setRackModalOpen(true);
  };

  const openRackEdit = (slot: any) => {
    setEditingRackId(slot.id);
    setRackForm({
      productId: slot.productId,
      order: slot.order,
      lookCode: slot.lookCode,
      watermark: slot.watermark,
      cutoutSrc: slot.cutoutSrc || "",
      angledCutoutSrc: slot.angledCutoutSrc || "",
      backAngledSrc: slot.backAngledSrc || "",
      fabricSpec: slot.fabricSpec || "",
      fabricMacro: slot.fabricMacro || "/media/fabric-pique.png",
      isActive: slot.isActive,
    });
    setRackModalOpen(true);
  };

  const runAutoCutoutForRack = async () => {
    const prod = products.find((p) => p.id === rackForm.productId);
    const sourceUrl = rackForm.cutoutSrc || prod?.thumbnail;
    if (!sourceUrl) {
      toast.error("Vui lòng chọn sản phẩm có ảnh nguồn trước");
      return;
    }
    setRunningStudio(true);
    try {
      const res = await adminApi.generateStudioCutout(sourceUrl);
      const outUrl = res.data?.data?.url;
      if (outUrl) {
        setRackForm((prev) => ({
          ...prev,
          cutoutSrc: outUrl,
          angledCutoutSrc: prev.angledCutoutSrc || outUrl,
          backAngledSrc: prev.backAngledSrc || outUrl,
        }));
        toast.success("Sharp Studio đã tách nền trong suốt 800×1040 WebP!");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Không tách nền được ảnh này");
    } finally {
      setRunningStudio(false);
    }
  };

  const saveRack = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...rackForm,
        order: Number(rackForm.order),
        cutoutSrc: rackForm.cutoutSrc || null,
        angledCutoutSrc: rackForm.angledCutoutSrc || null,
        backAngledSrc: rackForm.backAngledSrc || null,
        fabricSpec: rackForm.fabricSpec || null,
        fabricMacro: rackForm.fabricMacro || null,
      };
      if (editingRackId) {
        await adminApi.updateRackSlot(editingRackId, payload);
        toast.success("Đã cập nhật vị trí sào");
      } else {
        await adminApi.createRackSlot(payload);
        toast.success("Đã thêm sản phẩm lên Sào Trưng Bày");
      }
      setRackModalOpen(false);
      loadOverview();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Lưu thất bại");
    } finally {
      setSaving(false);
    }
  };

  const deleteRack = async (id: string) => {
    try {
      await adminApi.deleteRackSlot(id);
      toast.success("Đã gỡ khỏi Sào Trưng Bày");
      loadOverview();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Không xoá được");
    }
  };

  // === RUNWAY HANDLERS ===
  const openRunwayCreate = () => {
    const nextNum = String(runwayLooks.length + 1).padStart(2, "0");
    setEditingRunwayId(null);
    setRunwayForm({
      order: runwayLooks.length,
      lookNumber: nextNum,
      subtitleVi: "Bản Phối Mới 2026",
      subtitleEn: "New Tailored Silhouette",
      modelSrc: studio?.baseModels[0]?.previewUrl || "/media/runway/look-01.webp",
      piece1ProductId: products[0]?.id || "",
      piece2ProductId: products[1]?.id || "",
      isActive: true,
    });
    setRunwayModalOpen(true);
  };

  const openRunwayEdit = (lk: any) => {
    setEditingRunwayId(lk.id);
    setRunwayForm({
      order: lk.order,
      lookNumber: lk.lookNumber,
      subtitleVi: lk.subtitleVi,
      subtitleEn: lk.subtitleEn,
      modelSrc: lk.modelSrc,
      piece1ProductId: lk.piece1ProductId,
      piece2ProductId: lk.piece2ProductId || "",
      isActive: lk.isActive,
    });
    setRunwayModalOpen(true);
  };

  const runVirtualTryOn = async () => {
    const prod = products.find((p) => p.id === runwayForm.piece1ProductId);
    if (!prod?.thumbnail) {
      toast.error("Vui lòng chọn Sản phẩm chính 1 trước");
      return;
    }
    setRunningStudio(true);
    try {
      const res = await adminApi.generateVirtualTryOn({
        garmentImageUrl: prod.thumbnail,
        modelPoseId: selectedPoseId,
        category: "tops",
      });
      const d = res.data?.data;
      if (d?.url) {
        setRunwayForm((prev) => ({ ...prev, modelSrc: d.url }));
      }
      if (d?.requiresAiKey) {
        toast.info(d.message, { duration: 6000 });
      } else {
        toast.success(d?.message || "AI Virtual Try-On hoàn tất!");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Studio Try-On gặp lỗi");
    } finally {
      setRunningStudio(false);
    }
  };

  const saveRunway = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...runwayForm,
        order: Number(runwayForm.order),
        piece2ProductId: runwayForm.piece2ProductId || null,
      };
      if (editingRunwayId) {
        await adminApi.updateRunwayLook(editingRunwayId, payload);
        toast.success("Đã cập nhật Look sàn diễn");
      } else {
        await adminApi.createRunwayLook(payload);
        toast.success("Đã thêm Look mới lên Sàn Diễn 3D");
      }
      setRunwayModalOpen(false);
      loadOverview();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Lưu Look thất bại");
    } finally {
      setSaving(false);
    }
  };

  const deleteRunway = async (id: string) => {
    try {
      await adminApi.deleteRunwayLook(id);
      toast.success("Đã xoá Look sàn diễn");
      loadOverview();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Không xoá được");
    }
  };

  // === FABRIC HANDLERS ===
  const openFabricCreate = () => {
    setEditingFabricId(null);
    setFabricForm({
      slug: `fabric-${Date.now().toString(36).slice(-4)}`,
      order: fabrics.length,
      nameVi: "",
      nameEn: "",
      gsm: "240 GSM",
      specVi: "",
      specEn: "",
      descriptionVi: "",
      descriptionEn: "",
      weaveLabelVi: "Dệt Cao Cấp",
      weaveLabelEn: "Atelier Weave",
      image: "/media/fabric-pique.png",
      weaveDensity: 88,
      breathability: 86,
      structure: 90,
      isActive: true,
    });
    setFabricModalOpen(true);
  };

  const openFabricEdit = (f: any) => {
    setEditingFabricId(f.id);
    setFabricForm({
      slug: f.slug,
      order: f.order,
      nameVi: f.nameVi,
      nameEn: f.nameEn,
      gsm: f.gsm,
      specVi: f.specVi,
      specEn: f.specEn,
      descriptionVi: f.descriptionVi,
      descriptionEn: f.descriptionEn,
      weaveLabelVi: f.weaveLabelVi,
      weaveLabelEn: f.weaveLabelEn,
      image: f.image,
      weaveDensity: f.weaveDensity,
      breathability: f.breathability,
      structure: f.structure,
      isActive: f.isActive,
    });
    setFabricModalOpen(true);
  };

  const saveFabric = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...fabricForm,
        order: Number(fabricForm.order),
        weaveDensity: Number(fabricForm.weaveDensity),
        breathability: Number(fabricForm.breathability),
        structure: Number(fabricForm.structure),
      };
      if (editingFabricId) {
        const { slug: _ignore, ...rest } = payload;
        await adminApi.updateFabricSpecimen(editingFabricId, rest);
        toast.success("Đã cập nhật mẫu chất liệu");
      } else {
        await adminApi.createFabricSpecimen(payload);
        toast.success("Đã thêm chất liệu vào Phòng Lab");
      }
      setFabricModalOpen(false);
      loadOverview();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Lưu chất liệu thất bại");
    } finally {
      setSaving(false);
    }
  };

  const deleteFabric = async (id: string) => {
    try {
      await adminApi.deleteFabricSpecimen(id);
      toast.success("Đã xoá chất liệu");
      loadOverview();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Không xoá được");
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="MAISON MERCHANDISING CMS"
        title="Showroom & Studio Try-On"
        subtitle="Quản lý động Sào Trưng Bày Atelier, Sàn Diễn 3D Odaline và Phòng Lab Chất Liệu — thay đổi cập nhật trực tiếp lên trang chủ không cần sửa code."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="btn-secondary inline-flex min-h-[42px] items-center gap-1.5 px-3.5 text-xs"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Xem trang chủ
            </Link>
            <Button
              size="sm"
              onClick={() => {
                if (tab === "rack") openRackCreate();
                else if (tab === "runway") openRunwayCreate();
                else openFabricCreate();
              }}
            >
              <Plus className="mr-1.5 h-4 w-4" />
              {tab === "rack"
                ? "Thêm áo lên sào"
                : tab === "runway"
                  ? "Thêm Look sàn diễn"
                  : "Thêm mẫu vải"}
            </Button>
          </div>
        }
      />

      {/* Studio Pipeline Status Banner */}
      {studio && (
        <div className="flex flex-col gap-3 rounded-[2px] border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-bronze/40 bg-bronze/10 text-bronze">
              <Wand2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-fg">
                  Studio Pipeline · Tách nền & AI Khoác Mẫu
                </p>
                <StatusPill tone={studio.aiTryOnEnabled ? "emerald" : "amber"}>
                  {studio.aiTryOnEnabled
                    ? `AI VTON: ${studio.activeAiProvider}`
                    : "Sharp Cutout Sẵn Sàng · AI Key Chưa Cấu Hình"}
                </StatusPill>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-fg-secondary">
                {studio.setupGuide}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadOverview}
            className="btn-ghost inline-flex min-h-[40px] shrink-0 items-center gap-1.5 px-3 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Làm mới
          </button>
        </div>
      )}

      {/* Editorial Tab Bar */}
      <div className="flex flex-wrap gap-2 border-b border-line pb-3">
        {[
          { id: "rack" as const, icon: Shirt, label: `Sào Trưng Bày (${rackSlots.length}/9)` },
          { id: "runway" as const, icon: Layers, label: `Sàn Diễn 3D (${runwayLooks.length})` },
          { id: "fabrics" as const, icon: Microscope, label: `Phòng Lab Vải (${fabrics.length})` },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "inline-flex min-h-[42px] items-center gap-2 rounded-[2px] border px-4 font-mono text-xs uppercase tracking-[0.14em] transition-colors",
                active
                  ? "border-cta bg-cta text-cta-fg"
                  : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : tab === "rack" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rackSlots.map((slot) => (
            <div
              key={slot.id}
              className="flex flex-col justify-between rounded-[2px] border border-line bg-surface p-4"
            >
              <div className="flex gap-4">
                <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-[2px] border border-line bg-elevated">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={slot.angledCutoutSrc || slot.cutoutSrc || slot.product?.thumbnail}
                    alt={slot.product?.name}
                    className="h-full w-full object-contain p-1"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-bronze">
                      {slot.lookCode} · #{slot.order + 1}
                    </span>
                    <StatusPill tone={slot.isActive ? "emerald" : "muted"}>
                      {slot.isActive ? "Đang treo" : "Ẩn"}
                    </StatusPill>
                  </div>
                  <h3 className="mt-1 truncate font-display text-lg font-medium text-fg">
                    {slot.product?.name}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-fg-muted">
                    Watermark: {slot.watermark}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-fg-secondary">
                    {slot.fabricSpec || slot.product?.material || "—"}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-end gap-2 border-t border-line pt-3">
                <button
                  type="button"
                  onClick={() => openRackEdit(slot)}
                  className="btn-ghost inline-flex min-h-[36px] items-center gap-1 px-2.5 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Sửa
                </button>
                <button
                  type="button"
                  onClick={() => deleteRack(slot.id)}
                  className="btn-ghost inline-flex min-h-[36px] items-center gap-1 px-2.5 text-xs text-error hover:text-error"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Gỡ
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : tab === "runway" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {runwayLooks.map((lk) => (
            <div
              key={lk.id}
              className="flex flex-col justify-between rounded-[2px] border border-line bg-surface p-4"
            >
              <div className="flex gap-4">
                <div className="relative h-36 w-24 shrink-0 overflow-hidden rounded-[2px] border border-line bg-elevated">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={lk.modelSrc}
                    alt={lk.subtitleVi}
                    className="h-full w-full object-contain object-bottom p-1"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-bronze">
                      LOOK {lk.lookNumber}
                    </span>
                    <StatusPill tone={lk.isActive ? "emerald" : "muted"}>
                      {lk.isActive ? "Hiển thị" : "Ẩn"}
                    </StatusPill>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-medium text-fg">
                    {lk.subtitleVi}
                  </h3>
                  <p className="text-xs italic text-fg-muted">{lk.subtitleEn}</p>
                  <div className="mt-2 space-y-1 text-xs text-fg-secondary">
                    <p className="truncate">1. {lk.piece1Product?.name}</p>
                    {lk.piece2Product && (
                      <p className="truncate">2. {lk.piece2Product.name}</p>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-end gap-2 border-t border-line pt-3">
                <button
                  type="button"
                  onClick={() => openRunwayEdit(lk)}
                  className="btn-ghost inline-flex min-h-[36px] items-center gap-1 px-2.5 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Sửa / Try-On
                </button>
                <button
                  type="button"
                  onClick={() => deleteRunway(lk.id)}
                  className="btn-ghost inline-flex min-h-[36px] items-center gap-1 px-2.5 text-xs text-error hover:text-error"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xoá
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {fabrics.map((f) => (
            <div
              key={f.id}
              className="flex flex-col justify-between rounded-[2px] border border-line bg-surface p-4"
            >
              <div className="flex gap-4">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[2px] border border-line bg-elevated">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.image} alt={f.nameVi} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-bronze">
                      {f.gsm} · {f.weaveLabelVi}
                    </span>
                    <StatusPill tone={f.isActive ? "emerald" : "muted"}>
                      {f.isActive ? "Hiển thị" : "Ẩn"}
                    </StatusPill>
                  </div>
                  <h3 className="mt-1 font-display text-xl font-medium text-fg">{f.nameVi}</h3>
                  <p className="text-xs text-fg-muted">{f.nameEn}</p>
                  <p className="mt-1.5 font-mono text-[11px] text-fg-secondary">
                    Mật độ {f.weaveDensity} · Thoáng khí {f.breathability} · Phom {f.structure}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-end gap-2 border-t border-line pt-3">
                <button
                  type="button"
                  onClick={() => openFabricEdit(f)}
                  className="btn-ghost inline-flex min-h-[36px] items-center gap-1 px-2.5 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Sửa
                </button>
                <button
                  type="button"
                  onClick={() => deleteFabric(f.id)}
                  className="btn-ghost inline-flex min-h-[36px] items-center gap-1 px-2.5 text-xs text-error hover:text-error"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xoá
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RACK SLOT MODAL */}
      <AdminModal
        open={rackModalOpen}
        onClose={() => setRackModalOpen(false)}
        title={editingRackId ? "Chỉnh sửa vị trí Sào Trưng Bày" : "Thêm sản phẩm lên Sào Trưng Bày"}
      >
        <form onSubmit={saveRack} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-fg-secondary">
              Chọn sản phẩm từ kho
            </label>
            <select
              value={rackForm.productId}
              onChange={(e) => setRackForm({ ...rackForm, productId: e.target.value })}
              className="input"
              required
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.slug})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Mã Look</label>
              <input
                value={rackForm.lookCode}
                onChange={(e) => setRackForm({ ...rackForm, lookCode: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Watermark nền</label>
              <input
                value={rackForm.watermark}
                onChange={(e) => setRackForm({ ...rackForm, watermark: e.target.value })}
                className="input uppercase"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Thứ tự</label>
              <input
                type="number"
                value={rackForm.order}
                onChange={(e) => setRackForm({ ...rackForm, order: Number(e.target.value) })}
                className="input"
              />
            </div>
          </div>

          <div className="rounded-[2px] border border-bronze/35 bg-elevated p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-bronze">
                <Scissors className="h-3.5 w-3.5" />
                Tự động tách nền Studio (Sharp)
              </span>
              <button
                type="button"
                disabled={runningStudio}
                onClick={runAutoCutoutForRack}
                className="btn-secondary min-h-[36px] px-3 text-xs"
              >
                {runningStudio ? "Đang tách nền..." : "Tách nền áo tự động"}
              </button>
            </div>
            <p className="mt-1 text-xs text-fg-muted">
              Tự động tách phông trắng thành ảnh WebP trong suốt 800×1040 để treo lên thanh đồng sào.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Ảnh chính diện (Cutout)</label>
              <input
                value={rackForm.cutoutSrc}
                onChange={(e) => setRackForm({ ...rackForm, cutoutSrc: e.target.value })}
                placeholder="Để trống sẽ tự lấy ảnh sản phẩm"
                className="input text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Ảnh nghiêng 45° (trên sào)</label>
              <input
                value={rackForm.angledCutoutSrc}
                onChange={(e) => setRackForm({ ...rackForm, angledCutoutSrc: e.target.value })}
                placeholder="/uploads/studio/..."
                className="input text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-fg-secondary">Thông số vải</label>
            <input
              value={rackForm.fabricSpec}
              onChange={(e) => setRackForm({ ...rackForm, fabricSpec: e.target.value })}
              placeholder="VD: 240 GSM · Double-Mercerized Compact Cotton"
              className="input text-xs"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-fg">
            <input
              type="checkbox"
              checked={rackForm.isActive}
              onChange={(e) => setRackForm({ ...rackForm, isActive: e.target.checked })}
              className="h-4 w-4 accent-bronze"
            />
            Hiển thị trên Sào Trưng Bày trang chủ
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setRackModalOpen(false)}>
              Huỷ
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </form>
      </AdminModal>

      {/* RUNWAY LOOK MODAL */}
      <AdminModal
        open={runwayModalOpen}
        onClose={() => setRunwayModalOpen(false)}
        title={editingRunwayId ? "Chỉnh sửa Look Sàn Diễn 3D" : "Tạo Look Sàn Diễn 3D Mới"}
      >
        <form onSubmit={saveRunway} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Số Look</label>
              <input
                value={runwayForm.lookNumber}
                onChange={(e) => setRunwayForm({ ...runwayForm, lookNumber: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Thứ tự</label>
              <input
                type="number"
                value={runwayForm.order}
                onChange={(e) => setRunwayForm({ ...runwayForm, order: Number(e.target.value) })}
                className="input"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-xs text-fg">
                <input
                  type="checkbox"
                  checked={runwayForm.isActive}
                  onChange={(e) => setRunwayForm({ ...runwayForm, isActive: e.target.checked })}
                  className="h-4 w-4 accent-bronze"
                />
                Hiển thị
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Tên bản phối (Tiếng Việt)</label>
              <input
                value={runwayForm.subtitleVi}
                onChange={(e) => setRunwayForm({ ...runwayForm, subtitleVi: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Look Title (English)</label>
              <input
                value={runwayForm.subtitleEn}
                onChange={(e) => setRunwayForm({ ...runwayForm, subtitleEn: e.target.value })}
                className="input"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Sản phẩm chính (trên mẫu)</label>
              <select
                value={runwayForm.piece1ProductId}
                onChange={(e) => setRunwayForm({ ...runwayForm, piece1ProductId: e.target.value })}
                className="input"
                required
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Sản phẩm phối kèm 2</label>
              <select
                value={runwayForm.piece2ProductId}
                onChange={(e) => setRunwayForm({ ...runwayForm, piece2ProductId: e.target.value })}
                className="input"
              >
                <option value="">-- Không chọn --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Studio Virtual Try-On Generator */}
          <div className="space-y-3 rounded-[2px] border border-bronze/40 bg-elevated p-3.5">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-bronze">
              <Sparkles className="h-3.5 w-3.5" />
              Studio Khoác Áo Lên Người Mẫu (AI Virtual Try-On)
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                value={selectedPoseId}
                onChange={(e) => setSelectedPoseId(e.target.value)}
                className="input flex-1 text-xs"
              >
                {(studio?.baseModels || []).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nameVi}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={runningStudio}
                onClick={runVirtualTryOn}
                className="btn-primary min-h-[42px] shrink-0 gap-1.5 px-4 text-xs"
              >
                <Wand2 className="h-3.5 w-3.5" />
                {runningStudio ? "Đang xử lý..." : "Khoác lên mẫu"}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-fg-secondary">
              Ảnh người mẫu toàn thân (PNG/WebP tách nền)
            </label>
            <div className="flex gap-2">
              <input
                value={runwayForm.modelSrc}
                onChange={(e) => setRunwayForm({ ...runwayForm, modelSrc: e.target.value })}
                className="input flex-1 text-xs"
                required
              />
              <label className="btn-secondary inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 px-3 text-xs">
                <Upload className="h-3.5 w-3.5" />
                Tải ảnh
                <input
                  type="file"
                  accept="image/png,image/webp,image/jpeg"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadAsset(f, (url) => setRunwayForm((p) => ({ ...p, modelSrc: url })));
                  }}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setRunwayModalOpen(false)}>
              Huỷ
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu Look"}
            </Button>
          </div>
        </form>
      </AdminModal>

      {/* FABRIC SPECIMEN MODAL */}
      <AdminModal
        open={fabricModalOpen}
        onClose={() => setFabricModalOpen(false)}
        title={editingFabricId ? "Chỉnh sửa Mẫu Chất Liệu" : "Thêm Mẫu Chất Liệu Mới"}
      >
        <form onSubmit={saveFabric} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Tên chất liệu (VI)</label>
              <input
                value={fabricForm.nameVi}
                onChange={(e) => setFabricForm({ ...fabricForm, nameVi: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Fabric Name (EN)</label>
              <input
                value={fabricForm.nameEn}
                onChange={(e) => setFabricForm({ ...fabricForm, nameEn: e.target.value })}
                className="input"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Định lượng GSM</label>
              <input
                value={fabricForm.gsm}
                onChange={(e) => setFabricForm({ ...fabricForm, gsm: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Nhãn dệt (VI)</label>
              <input
                value={fabricForm.weaveLabelVi}
                onChange={(e) => setFabricForm({ ...fabricForm, weaveLabelVi: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Weave Label (EN)</label>
              <input
                value={fabricForm.weaveLabelEn}
                onChange={(e) => setFabricForm({ ...fabricForm, weaveLabelEn: e.target.value })}
                className="input"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Thông số (VI)</label>
              <input
                value={fabricForm.specVi}
                onChange={(e) => setFabricForm({ ...fabricForm, specVi: e.target.value })}
                className="input text-xs"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Spec (EN)</label>
              <input
                value={fabricForm.specEn}
                onChange={(e) => setFabricForm({ ...fabricForm, specEn: e.target.value })}
                className="input text-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Mô tả (VI)</label>
              <textarea
                rows={2}
                value={fabricForm.descriptionVi}
                onChange={(e) => setFabricForm({ ...fabricForm, descriptionVi: e.target.value })}
                className="input text-xs"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Description (EN)</label>
              <textarea
                rows={2}
                value={fabricForm.descriptionEn}
                onChange={(e) => setFabricForm({ ...fabricForm, descriptionEn: e.target.value })}
                className="input text-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">
                Mật độ ({fabricForm.weaveDensity}/100)
              </label>
              <input
                type="range"
                min={10}
                max={100}
                value={fabricForm.weaveDensity}
                onChange={(e) => setFabricForm({ ...fabricForm, weaveDensity: Number(e.target.value) })}
                className="w-full accent-bronze"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">
                Thoáng khí ({fabricForm.breathability}/100)
              </label>
              <input
                type="range"
                min={10}
                max={100}
                value={fabricForm.breathability}
                onChange={(e) => setFabricForm({ ...fabricForm, breathability: Number(e.target.value) })}
                className="w-full accent-bronze"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">
                Đứng phom ({fabricForm.structure}/100)
              </label>
              <input
                type="range"
                min={10}
                max={100}
                value={fabricForm.structure}
                onChange={(e) => setFabricForm({ ...fabricForm, structure: Number(e.target.value) })}
                className="w-full accent-bronze"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-fg-secondary">Ảnh macro sợi vải</label>
            <div className="flex gap-2">
              <input
                value={fabricForm.image}
                onChange={(e) => setFabricForm({ ...fabricForm, image: e.target.value })}
                className="input flex-1 text-xs"
                required
              />
              <label className="btn-secondary inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 px-3 text-xs">
                <Upload className="h-3.5 w-3.5" />
                Tải ảnh
                <input
                  type="file"
                  accept="image/png,image/webp,image/jpeg"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadAsset(f, (url) => setFabricForm((p) => ({ ...p, image: url })));
                  }}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setFabricModalOpen(false)}>
              Huỷ
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu chất liệu"}
            </Button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}

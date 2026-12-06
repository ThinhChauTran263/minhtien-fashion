"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "@/lib/api";
import { resolveProductImage } from "@/lib/catalog-media";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { AdminModal, AdminPageHeader, StatusPill } from "@/components/admin/admin-ui";
import { Button, Skeleton } from "@/components/ui";

interface Banner {
  id: string;
  title: string;
  image: string;
  imageMobile: string | null;
  link: string | null;
  position: string;
  order: number;
  isActive: boolean;
}

const positionLabels: Record<string, string> = {
  "home-hero": "Trang chủ - Hero",
  "home-sub": "Trang chủ - Phụ",
  "category-top": "Danh mục - Đầu trang",
};

const defaultForm = {
  title: "",
  image: "",
  imageMobile: "",
  link: "",
  position: "home-hero",
  order: 0,
  isActive: true,
};

export default function AdminBannerPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchBanners = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getBanners();
      setBanners(res.data.data);
    } catch {
      toast.error("Không tải được banner");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(defaultForm);
    setFormError("");
    setShowForm(true);
  };

  const openEdit = (banner: Banner) => {
    setEditingId(banner.id);
    setForm({
      title: banner.title,
      image: banner.image,
      imageMobile: banner.imageMobile || "",
      link: banner.link || "",
      position: banner.position,
      order: banner.order,
      isActive: banner.isActive,
    });
    setFormError("");
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError("");
    try {
      const payload = {
        ...form,
        order: Number(form.order),
        imageMobile: form.imageMobile || undefined,
        link: form.link || undefined,
      };

      if (editingId) {
        await adminApi.updateBanner(editingId, payload);
        toast.success("Đã cập nhật banner");
      } else {
        await adminApi.createBanner(payload);
        toast.success("Đã tạo banner");
      }
      setShowForm(false);
      fetchBanners();
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await adminApi.deleteBanner(deleteId);
      toast.success("Đã xóa banner");
      setDeleteId(null);
      fetchBanners();
    } catch {
      toast.error("Không xóa được banner");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="Campaign Visuals"
        title="Quản lý Banner"
        subtitle="Cấu hình ảnh chiến dịch trang chủ và trang danh mục."
        actions={
          <Button type="button" onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Thêm banner</span>
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-56 rounded-[2px]" />
          ))}
        </div>
      ) : banners.length === 0 ? (
        <div className="rounded-[2px] border border-line bg-surface p-12 text-center text-sm text-fg-muted">
          Chưa có banner nào
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {banners.map((banner) => (
            <div
              key={banner.id}
              className="overflow-hidden rounded-[2px] border border-line bg-surface"
            >
              <div className="relative aspect-[16/6] bg-elevated">
                <img
                  src={resolveProductImage(banner.image, "hero-desktop")}
                  alt={banner.title}
                  className="h-full w-full object-cover"
                />
                {!banner.isActive && (
                  <div className="absolute left-3 top-3">
                    <StatusPill tone="muted">Ẩn</StatusPill>
                  </div>
                )}
              </div>

              <div className="flex items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-medium text-fg">
                    {banner.title}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-fg-secondary">
                    {positionLabels[banner.position] || banner.position} · Thứ tự:{" "}
                    {banner.order}
                  </p>
                  {banner.link && (
                    <p className="mt-0.5 max-w-[240px] truncate font-mono text-xs text-fg-muted">
                      {banner.link}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(banner)}
                    aria-label="Sửa banner"
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-tint hover:text-bronze"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(banner.id)}
                    aria-label="Xóa banner"
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-error-light hover:text-error"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editingId ? "Sửa banner" : "Thêm banner"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-[2px] border border-error/35 bg-error-light p-3 text-sm text-error">
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
              Tiêu đề *
            </label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input"
              placeholder="Banner khuyến mãi hè"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
              URL ảnh *
            </label>
            <input
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              className="input"
              placeholder="/media/hero-light-desktop.png"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
              URL ảnh mobile
            </label>
            <input
              value={form.imageMobile}
              onChange={(e) => setForm({ ...form, imageMobile: e.target.value })}
              className="input"
              placeholder="/media/hero-light-mobile.png"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
              Link đích
            </label>
            <input
              value={form.link}
              onChange={(e) => setForm({ ...form, link: e.target.value })}
              className="input"
              placeholder="/ao-co-co"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Vị trí *
              </label>
              <select
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                className="input"
              >
                <option value="home-hero">Trang chủ - Hero</option>
                <option value="home-sub">Trang chủ - Phụ</option>
                <option value="category-top">Danh mục - Đầu trang</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Thứ tự
              </label>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="input font-mono tabular-nums"
                min={0}
              />
            </div>
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-fg-secondary">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 rounded-[2px] accent-bronze"
            />
            <span>Hiển thị</span>
          </label>

          <div className="flex justify-end gap-3 border-t border-line pt-4">
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
              Huỷ
            </Button>
            <Button type="submit" loading={submitting}>
              {submitting ? "Đang lưu..." : editingId ? "Cập nhật" : "Tạo banner"}
            </Button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={!!deleteId}
        title="Xóa banner"
        message="Bạn có chắc muốn xóa banner này? Hành động không thể hoàn tác."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}

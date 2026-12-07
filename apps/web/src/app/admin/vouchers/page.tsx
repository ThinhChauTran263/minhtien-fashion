"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "@/lib/api";
import { formatPrice, formatDate } from "@/lib/utils";
import { DataTable, type Column } from "@/components/admin/data-table";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { AdminModal, AdminPageHeader, StatusPill } from "@/components/admin/admin-ui";
import { Button, Skeleton } from "@/components/ui";

interface Voucher {
  id: string;
  code: string;
  title?: string | null;
  description: string | null;
  type: string;
  value: number;
  minOrder: number | null;
  maxDiscount: number | null;
  usageLimit: number | null;
  usageCount: number;
  perUserLimit: number;
  isPublic?: boolean;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
}

const typeLabels: Record<string, string> = {
  PERCENT: "Phần trăm",
  FIXED: "Cố định",
  FREE_SHIPPING: "Free ship",
};

const defaultForm = {
  code: "",
  title: "",
  description: "",
  type: "PERCENT" as string,
  value: 0,
  minOrder: 0,
  maxDiscount: 0,
  usageLimit: 100,
  perUserLimit: 1,
  isPublic: true,
  startsAt: "",
  expiresAt: "",
  isActive: true,
};

export default function AdminVoucherPage() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchVouchers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getVouchers({ page, limit: 20 });
      setVouchers(res.data.data.items);
      setTotalPages(res.data.data.totalPages);
    } catch {
      toast.error("Không thể tải voucher");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchVouchers();
  }, [fetchVouchers]);

  const openCreate = () => {
    setEditingId(null);
    setForm(defaultForm);
    setFormError("");
    setShowForm(true);
  };

  const openEdit = (voucher: Voucher) => {
    setEditingId(voucher.id);
    setForm({
      code: voucher.code,
      title: voucher.title || "",
      description: voucher.description || "",
      type: voucher.type,
      value: Number(voucher.value),
      minOrder: voucher.minOrder ? Number(voucher.minOrder) : 0,
      maxDiscount: voucher.maxDiscount ? Number(voucher.maxDiscount) : 0,
      usageLimit: voucher.usageLimit || 100,
      perUserLimit: voucher.perUserLimit,
      isPublic: voucher.isPublic !== false,
      startsAt: voucher.startsAt ? voucher.startsAt.slice(0, 16) : "",
      expiresAt: voucher.expiresAt ? voucher.expiresAt.slice(0, 16) : "",
      isActive: voucher.isActive,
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
        title: form.title.trim() || undefined,
        value: Number(form.value),
        minOrder: form.minOrder ? Number(form.minOrder) : undefined,
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : undefined,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : undefined,
        perUserLimit: Number(form.perUserLimit),
        isPublic: Boolean(form.isPublic),
      };

      if (editingId) {
        await adminApi.updateVoucher(editingId, payload);
        toast.success("Đã cập nhật voucher");
      } else {
        await adminApi.createVoucher(payload);
        toast.success("Đã tạo voucher");
      }
      setShowForm(false);
      fetchVouchers();
    } catch (err: any) {
      setFormError(err.response?.data?.error || err.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await adminApi.deleteVoucher(deleteId);
      toast.success("Đã xóa voucher");
      setDeleteId(null);
      fetchVouchers();
    } catch {
      toast.error("Không xóa được voucher");
    } finally {
      setDeleting(false);
    }
  };

  const columns: Column<Voucher>[] = [
    {
      key: "code",
      label: "Code",
      render: (item) => (
        <span className="font-mono font-semibold text-bronze">{item.code}</span>
      ),
    },
    {
      key: "type",
      label: "Loại",
      render: (item) => typeLabels[item.type] || item.type,
    },
    {
      key: "value",
      label: "Giá trị",
      render: (item) => (
        <span className="font-mono font-semibold tabular-nums text-fg">
          {item.type === "PERCENT"
            ? `${Number(item.value)}%`
            : item.type === "FREE_SHIPPING"
            ? "Free ship"
            : formatPrice(Number(item.value))}
        </span>
      ),
    },
    {
      key: "minOrder",
      label: "Đơn tối thiểu",
      render: (item) => (
        <span className="font-mono tabular-nums">
          {item.minOrder ? formatPrice(Number(item.minOrder)) : "—"}
        </span>
      ),
    },
    {
      key: "usage",
      label: "Lượt dùng",
      render: (item) => (
        <span className="font-mono tabular-nums">
          {item.usageCount}/{item.usageLimit || "∞"}
        </span>
      ),
    },
    {
      key: "expiresAt",
      label: "Hạn",
      render: (item) => (
        <span className="font-mono text-xs tabular-nums text-fg-muted">
          {formatDate(item.expiresAt)}
        </span>
      ),
    },
    {
      key: "isActive",
      label: "Trạng thái",
      render: (item) => (
        <StatusPill tone={item.isActive ? "emerald" : "muted"}>
          {item.isActive ? "Hoạt động" : "Tắt"}
        </StatusPill>
      ),
    },
    {
      key: "actions",
      label: "",
      className: "w-24 text-right",
      render: (item) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => openEdit(item)}
            aria-label="Sửa voucher"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-tint hover:text-bronze"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteId(item.id)}
            aria-label="Xóa voucher"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-error-light hover:text-error"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="Promotions"
        title="Quản lý Voucher"
        subtitle="Thiết lập mã giảm giá theo phần trăm, cố định và miễn phí vận chuyển."
        actions={
          <Button type="button" onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Thêm voucher</span>
          </Button>
        }
      />

      {loading ? (
        <Skeleton className="h-72 w-full rounded-[2px]" />
      ) : (
        <DataTable
          columns={columns}
          data={vouchers}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          emptyMessage="Chưa có voucher nào"
        />
      )}

      <AdminModal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editingId ? "Sửa voucher" : "Thêm voucher"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-[2px] border border-error/35 bg-error-light p-3 text-sm text-error">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Mã code *
              </label>
              <input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                className="input font-mono"
                placeholder="SALE20"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Tên ưu đãi (hiển thị cho khách trên Ví Ưu Đãi)
              </label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input"
                placeholder="VD: Đặc quyền Mùa Đông · Giảm 10%"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Mô tả
              </label>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input"
                placeholder="Giảm 20% cho đơn từ 500K"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Loại *
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input"
              >
                <option value="PERCENT">Phần trăm (%)</option>
                <option value="FIXED">Cố định (VNĐ)</option>
                <option value="FREE_SHIPPING">Free ship</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Giá trị {form.type === "PERCENT" ? "(%)" : "(VNĐ)"}
              </label>
              <input
                type="number"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
                className="input font-mono tabular-nums"
                min={0}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Đơn tối thiểu
              </label>
              <input
                type="number"
                value={form.minOrder}
                onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })}
                className="input font-mono tabular-nums"
                min={0}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Giảm tối đa
              </label>
              <input
                type="number"
                value={form.maxDiscount}
                onChange={(e) => setForm({ ...form, maxDiscount: Number(e.target.value) })}
                className="input font-mono tabular-nums"
                min={0}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Lượt dùng tối đa
              </label>
              <input
                type="number"
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })}
                className="input font-mono tabular-nums"
                min={1}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Giới hạn/user
              </label>
              <input
                type="number"
                value={form.perUserLimit}
                onChange={(e) => setForm({ ...form, perUserLimit: Number(e.target.value) })}
                className="input font-mono tabular-nums"
                min={1}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Bắt đầu *
              </label>
              <input
                type="datetime-local"
                value={form.startsAt}
                onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Kết thúc *
              </label>
              <input
                type="datetime-local"
                value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                className="input"
                required
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-fg-secondary">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="h-4 w-4 rounded-[2px] accent-bronze"
              />
              <span>Kích hoạt</span>
            </label>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-fg-secondary">
              <input
                type="checkbox"
                checked={form.isPublic}
                onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
                className="h-4 w-4 rounded-[2px] accent-bronze"
              />
              <span>Hiển thị công khai trên Ví Ưu Đãi & Thanh toán</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-line pt-4">
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
              Huỷ
            </Button>
            <Button type="submit" loading={submitting}>
              {submitting ? "Đang lưu..." : editingId ? "Cập nhật" : "Tạo voucher"}
            </Button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={!!deleteId}
        title="Xóa voucher"
        message="Bạn có chắc muốn xóa voucher này? Hành động không thể hoàn tác."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}

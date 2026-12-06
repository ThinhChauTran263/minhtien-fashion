"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, adminApi } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { AdminModal, AdminPageHeader, StatusPill } from "@/components/admin/admin-ui";
import { Button, Skeleton } from "@/components/ui";

interface ProductOption {
  id: string;
  name: string;
}

const emptyForm = {
  name: "",
  description: "",
  thumbnail: "",
  discountType: "PERCENT",
  discountValue: 10,
  isActive: true,
  items: [{ productId: "", quantity: 1 }],
};

export default function AdminBundlesPage() {
  const [bundles, setBundles] = useState<any[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/bundles");
      setBundles(res.data.data);
    } catch {
      toast.error("Không tải được danh sách combo");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    adminApi
      .getProducts({ limit: 100 })
      .then((res) => {
        setProducts(
          res.data.data.items.map((p: any) => ({ id: p.id, name: p.name }))
        );
      })
      .catch(() => {});
  }, [fetchData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/admin/bundles", {
        ...form,
        discountValue: Number(form.discountValue),
        items: form.items.filter((it: any) => it.productId),
      });
      toast.success("Đã tạo combo");
      setShowForm(false);
      setForm(emptyForm);
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await api.delete(`/admin/bundles/${deleteId}`).catch(() => {});
    toast.success("Đã xóa combo");
    setDeleteId(null);
    fetchData();
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="Curated Sets"
        title="Combo tiết kiệm"
        subtitle="Phối sẵn set trang phục với mức ưu đãi trọn gói."
        actions={
          <Button
            type="button"
            onClick={() => {
              setForm(emptyForm);
              setShowForm(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tạo combo</span>
          </Button>
        }
      />

      {loading ? (
        <Skeleton className="h-64 w-full rounded-[2px]" />
      ) : (
        <div className="overflow-hidden rounded-[2px] border border-line bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line bg-elevated text-left font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  <th className="px-4 py-3">Tên</th>
                  <th className="px-4 py-3">SP</th>
                  <th className="px-4 py-3">Giảm</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="w-16 px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {bundles.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-fg-muted">
                      Chưa có combo nào
                    </td>
                  </tr>
                ) : (
                  bundles.map((b) => (
                    <tr key={b.id} className="hover:bg-tint">
                      <td className="px-4 py-3 font-medium text-fg">{b.name}</td>
                      <td className="px-4 py-3 font-mono tabular-nums text-fg-secondary">
                        {b.items?.length ?? 0}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold tabular-nums text-bronze">
                        {b.discountType === "PERCENT"
                          ? `${Number(b.discountValue)}%`
                          : formatPrice(Number(b.discountValue))}
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill tone={b.isActive ? "emerald" : "muted"}>
                          {b.isActive ? "Bật" : "Tắt"}
                        </StatusPill>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteId(b.id)}
                          aria-label="Xóa combo"
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-error-light hover:text-error"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AdminModal open={showForm} onClose={() => setShowForm(false)} title="Tạo combo">
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input"
            placeholder="Tên combo *"
            required
          />
          <input
            value={form.thumbnail}
            onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
            className="input"
            placeholder="Thumbnail URL (VD: /media/lookbook-1.png)"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value })}
              className="input"
            >
              <option value="PERCENT">Phần trăm (%)</option>
              <option value="FIXED">Cố định (VNĐ)</option>
            </select>
            <input
              type="number"
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
              className="input font-mono tabular-nums"
              placeholder="Giá trị"
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-fg-secondary">
              Sản phẩm trong combo
            </p>
            <div className="space-y-2">
              {form.items.map((it: any, idx: number) => (
                <div key={idx} className="flex gap-2">
                  <select
                    value={it.productId}
                    onChange={(e) => {
                      const items = [...form.items];
                      items[idx].productId = e.target.value;
                      setForm({ ...form, items });
                    }}
                    className="input flex-1"
                  >
                    <option value="">-- Chọn SP --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={it.quantity}
                    onChange={(e) => {
                      const items = [...form.items];
                      items[idx].quantity = Number(e.target.value);
                      setForm({ ...form, items });
                    }}
                    className="input w-20 font-mono tabular-nums"
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  items: [...form.items, { productId: "", quantity: 1 }],
                })
              }
              className="mt-2 min-h-[36px] text-sm font-medium text-bronze hover:underline"
            >
              + Thêm sản phẩm
            </button>
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-fg-secondary">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 rounded-[2px] accent-bronze"
            />
            <span>Kích hoạt</span>
          </label>

          <div className="flex justify-end gap-3 border-t border-line pt-4">
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
              Huỷ
            </Button>
            <Button type="submit" loading={submitting}>
              {submitting ? "Đang tạo..." : "Tạo combo"}
            </Button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={!!deleteId}
        title="Xoá combo"
        message="Bạn có chắc muốn xoá combo này?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

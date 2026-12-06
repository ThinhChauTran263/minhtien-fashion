"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "@/lib/api";
import { formatDate } from "@/lib/customer-utils";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { AdminModal, AdminPageHeader, StatusPill } from "@/components/admin/admin-ui";
import { Button, Skeleton } from "@/components/ui";

const emptyForm = {
  name: "",
  startsAt: "",
  endsAt: "",
  isActive: true,
  items: [{ productId: "", salePrice: 0, quantity: 10 }],
};

export default function AdminFlashSalePage() {
  const [sales, setSales] = useState<any[]>([]);
  const [products, setProducts] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getFlashSales();
      setSales(res.data.data);
    } catch {
      toast.error("Không tải được flash sale");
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
      await adminApi.createFlashSale({
        ...form,
        items: form.items
          .filter((it: any) => it.productId)
          .map((it: any) => ({
            ...it,
            salePrice: Number(it.salePrice),
            quantity: Number(it.quantity),
          })),
      });
      toast.success("Đã tạo flash sale");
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
    await adminApi.deleteFlashSale(deleteId).catch(() => {});
    toast.success("Đã xóa flash sale");
    setDeleteId(null);
    fetchData();
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="Timed Campaigns"
        title="Flash Sale"
        subtitle="Thiết lập khung giờ ưu đãi giới hạn số lượng cho từng sản phẩm."
        actions={
          <Button
            type="button"
            onClick={() => {
              setForm(emptyForm);
              setShowForm(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tạo Flash Sale</span>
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
                  <th className="px-4 py-3">Bắt đầu</th>
                  <th className="px-4 py-3">Kết thúc</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="w-16 px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {sales.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-fg-muted">
                      Chưa có flash sale
                    </td>
                  </tr>
                ) : (
                  sales.map((s) => (
                    <tr key={s.id} className="hover:bg-tint">
                      <td className="px-4 py-3 font-medium text-fg">{s.name}</td>
                      <td className="px-4 py-3 font-mono tabular-nums text-fg-secondary">
                        {s._count?.items ?? 0}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-fg-muted">
                        {formatDate(s.startsAt)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-fg-muted">
                        {formatDate(s.endsAt)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill tone={s.isActive ? "emerald" : "muted"}>
                          {s.isActive ? "Bật" : "Tắt"}
                        </StatusPill>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteId(s.id)}
                          aria-label="Xóa flash sale"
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

      <AdminModal
        open={showForm}
        onClose={() => setShowForm(false)}
        title="Tạo Flash Sale"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input"
            placeholder="Tên flash sale *"
            required
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-fg-secondary">
                Bắt đầu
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
              <label className="mb-1.5 block text-xs font-medium text-fg-secondary">
                Kết thúc
              </label>
              <input
                type="datetime-local"
                value={form.endsAt}
                onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
                className="input"
                required
              />
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-fg-secondary">Sản phẩm</p>
            <div className="space-y-2">
              {form.items.map((it: any, idx: number) => (
                <div key={idx} className="grid grid-cols-[1fr_100px_76px] gap-2">
                  <select
                    value={it.productId}
                    onChange={(e) => {
                      const items = [...form.items];
                      items[idx].productId = e.target.value;
                      setForm({ ...form, items });
                    }}
                    className="input"
                  >
                    <option value="">-- SP --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Giá sale"
                    value={it.salePrice}
                    onChange={(e) => {
                      const items = [...form.items];
                      items[idx].salePrice = e.target.value;
                      setForm({ ...form, items });
                    }}
                    className="input font-mono tabular-nums"
                  />
                  <input
                    type="number"
                    placeholder="SL"
                    value={it.quantity}
                    onChange={(e) => {
                      const items = [...form.items];
                      items[idx].quantity = e.target.value;
                      setForm({ ...form, items });
                    }}
                    className="input font-mono tabular-nums"
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  items: [...form.items, { productId: "", salePrice: 0, quantity: 10 }],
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
              {submitting ? "Đang tạo..." : "Tạo"}
            </Button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={!!deleteId}
        title="Xoá flash sale"
        message="Bạn có chắc muốn xoá flash sale này?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

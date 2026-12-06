"use client";

import { useEffect, useState, useCallback } from "react";
import { AlertTriangle, Package, Save } from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "@/lib/api";
import { resolveProductImage } from "@/lib/catalog-media";
import { cn } from "@/lib/utils";
import { AdminPageHeader, StatusPill } from "@/components/admin/admin-ui";
import { Button, Skeleton } from "@/components/ui";

interface VariantRow {
  id: string;
  sku: string;
  size: string;
  color: string;
  stock: number;
  defectiveStock: number;
  product: { id: string; name: string; slug: string; thumbnail: string };
}

interface HistoryRow {
  id: string;
  createdAt: string;
  quantity: number;
  note: string | null;
  variant: {
    sku: string;
    size: string;
    color: string;
    product: { name: string; slug?: string; thumbnail: string };
  };
}

type Tab = "low" | "out" | "defective" | "history";

export default function AdminInventoryPage() {
  const [tab, setTab] = useState<Tab>("low");
  const [items, setItems] = useState<VariantRow[]>([]);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Record<string, number>>({});
  const [editingNote, setEditingNote] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === "low") {
        const res = await adminApi.getLowStock();
        setItems(res.data.data || []);
      } else if (tab === "out") {
        const res = await adminApi.getOutOfStock();
        setItems(res.data.data || []);
      } else if (tab === "defective") {
        const res = await adminApi.getDefectiveStock();
        setItems(res.data.data || []);
      } else if (tab === "history") {
        const res = await adminApi.getDisposalHistory();
        setHistory(res.data.data || []);
      }
    } catch {
      toast.error("Không tải được dữ liệu tồn kho");
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onUpdate = async (variantId: string) => {
    const value = editing[variantId];
    if (value === undefined) return;
    setSaving(variantId);
    try {
      await adminApi.updateVariantStock(variantId, value);
      toast.success("Đã cập nhật tồn kho");
      setEditing((e) => {
        const cp = { ...e };
        delete cp[variantId];
        return cp;
      });
      fetchData();
    } catch {
      toast.error("Không cập nhật được tồn kho");
    } finally {
      setSaving(null);
    }
  };

  const onDispose = async (variantId: string, maxQty: number) => {
    const qty = editing[variantId];
    if (qty === undefined || qty <= 0 || qty > maxQty) return;
    const note = editingNote[variantId] || "";
    setSaving(variantId);
    try {
      await adminApi.disposeDefectiveStock(variantId, qty, note);
      toast.success("Đã ghi nhận tiêu hủy hàng lỗi");
      setEditing((e) => {
        const cp = { ...e };
        delete cp[variantId];
        return cp;
      });
      setEditingNote((e) => {
        const cp = { ...e };
        delete cp[variantId];
        return cp;
      });
      fetchData();
    } catch {
      toast.error("Không xử lý được tiêu hủy");
    } finally {
      setSaving(null);
    }
  };

  const tabs: Array<{ id: Tab; label: string; icon?: typeof Package }> = [
    { id: "low", label: "Sắp hết", icon: AlertTriangle },
    { id: "out", label: "Đã hết", icon: Package },
    { id: "defective", label: "Hàng lỗi (Grade C)" },
    { id: "history", label: "Lịch sử tiêu hủy" },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="Stock Telemetry"
        title="Quản lý tồn kho"
        subtitle="Theo dõi SKU sắp hết, hết hàng, phân loại Grade C và lịch sử tiêu hủy."
      />

      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors md:min-h-[38px]",
                tab === item.id
                  ? "border-cta bg-cta font-semibold text-cta-fg"
                  : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
              )}
            >
              {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full rounded-[2px]" />
      ) : tab === "history" ? (
        history.length === 0 ? (
          <div className="rounded-[2px] border border-line bg-surface p-12 text-center text-sm text-fg-muted">
            Chưa có lịch sử tiêu hủy
          </div>
        ) : (
          <div className="overflow-hidden rounded-[2px] border border-line bg-surface">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line bg-elevated text-left font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                    <th className="px-4 py-3">Ngày</th>
                    <th className="px-4 py-3">Sản phẩm</th>
                    <th className="px-4 py-3">Phân loại</th>
                    <th className="px-4 py-3 text-right">Số lượng hủy</th>
                    <th className="px-4 py-3">Ghi chú</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {history.map((h) => (
                    <tr key={h.id} className="hover:bg-tint">
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-fg-muted">
                        {new Date(h.createdAt).toLocaleString("vi-VN")}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveProductImage(
                              h.variant.product.thumbnail,
                              h.variant.product.slug || h.variant.product.name
                            )}
                            alt={h.variant.product.name}
                            className="h-9 w-9 rounded-[2px] border border-line object-cover"
                          />
                          <span className="font-medium text-fg">
                            {h.variant.product.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-fg-secondary">
                        {h.variant.size} / {h.variant.color} ({h.variant.sku})
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-error">
                        {h.quantity}
                      </td>
                      <td
                        className="max-w-[200px] truncate px-4 py-3 text-fg-secondary"
                        title={h.note || ""}
                      >
                        {h.note || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : items.length === 0 ? (
        <div className="rounded-[2px] border border-line bg-surface p-12 text-center text-sm text-fg-muted">
          Không có sản phẩm nào trong danh mục này
        </div>
      ) : (
        <div className="overflow-hidden rounded-[2px] border border-line bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line bg-elevated text-left font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  <th className="px-4 py-3">Ảnh</th>
                  <th className="px-4 py-3">Sản phẩm</th>
                  <th className="px-4 py-3">Size / Màu</th>
                  <th className="px-4 py-3">SKU</th>
                  {tab === "defective" ? (
                    <>
                      <th className="w-36 px-4 py-3">Tồn lỗi</th>
                      <th className="w-[220px] px-4 py-3">Lý do / Ghi chú</th>
                      <th className="w-32 px-4 py-3">Hành động</th>
                    </>
                  ) : (
                    <>
                      <th className="px-4 py-3">Tồn kho bán</th>
                      <th className="px-4 py-3">Hành động</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((v) => (
                  <tr
                    key={v.id}
                    className={cn(
                      "transition-colors hover:bg-tint",
                      v.stock === 0 && tab !== "defective" && "bg-error-light/50",
                      v.stock > 0 &&
                        v.stock <= 3 &&
                        tab !== "defective" &&
                        "bg-warning-light/50"
                    )}
                  >
                    <td className="w-16 px-4 py-3">
                      <img
                        src={resolveProductImage(v.product.thumbnail, v.product.slug)}
                        alt={v.product.name}
                        className="h-11 w-9 rounded-[2px] border border-line object-cover"
                      />
                    </td>
                    <td className="px-4 py-3 font-medium text-fg">{v.product.name}</td>
                    <td className="px-4 py-3 text-fg-secondary">
                      {v.size} / {v.color}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-fg-muted">{v.sku}</td>

                    {tab === "defective" ? (
                      <>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={1}
                              max={v.defectiveStock}
                              placeholder={`${v.defectiveStock}`}
                              value={editing[v.id] !== undefined ? editing[v.id] : ""}
                              onChange={(e) =>
                                setEditing((cur) => ({
                                  ...cur,
                                  [v.id]: Number(e.target.value),
                                }))
                              }
                              className="input w-20 py-1.5 font-mono text-sm tabular-nums"
                            />
                            <StatusPill tone="rose">/ {v.defectiveStock}</StatusPill>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            placeholder="Ghi chú tiêu hủy..."
                            value={editingNote[v.id] !== undefined ? editingNote[v.id] : ""}
                            onChange={(e) =>
                              setEditingNote((cur) => ({
                                ...cur,
                                [v.id]: e.target.value,
                              }))
                            }
                            className="input py-1.5 text-sm"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => onDispose(v.id, v.defectiveStock)}
                            disabled={
                              !editing[v.id] ||
                              editing[v.id] <= 0 ||
                              editing[v.id] > v.defectiveStock
                            }
                            loading={saving === v.id}
                          >
                            <Save className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Tiêu hủy</span>
                          </Button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min={0}
                            defaultValue={v.stock}
                            onChange={(e) =>
                              setEditing((cur) => ({
                                ...cur,
                                [v.id]: Number(e.target.value),
                              }))
                            }
                            className="input w-24 py-1.5 font-mono text-sm tabular-nums"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => onUpdate(v.id)}
                            disabled={editing[v.id] === undefined}
                            loading={saving === v.id}
                          >
                            <Save className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Lưu</span>
                          </Button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

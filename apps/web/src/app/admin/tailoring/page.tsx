"use client";

import { useEffect, useState, useCallback } from "react";
import { Scissors, Phone, Mail, X, Trash2, Building2, Users } from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "@/lib/api";
import { cn, formatDate } from "@/lib/utils";
import { AdminPageHeader, StatusPill, type PillTone } from "@/components/admin/admin-ui";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Button, Skeleton } from "@/components/ui";

interface TailoringRequest {
  id: string;
  requestType: "CUSTOM" | "BULK";
  name: string;
  phone: string;
  email: string | null;
  company: string | null;
  quantity: number | null;
  requirements: string;
  status: string;
  adminNote: string | null;
  createdAt: string;
}

const STATUS: Record<string, { label: string; tone: PillTone }> = {
  NEW: { label: "Mới", tone: "ice" },
  CONTACTED: { label: "Đã liên hệ", tone: "amber" },
  DONE: { label: "Hoàn tất", tone: "emerald" },
  CANCELLED: { label: "Đã hủy", tone: "muted" },
};

const REQUEST_TYPES: Record<string, { label: string; tone: PillTone }> = {
  CUSTOM: { label: "Cá nhân", tone: "muted" },
  BULK: { label: "Số lượng lớn", tone: "champagne" },
};

export default function AdminTailoringPage() {
  const [items, setItems] = useState<TailoringRequest[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [newCount, setNewCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const [requestTypeFilter, setRequestTypeFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<TailoringRequest | null>(null);
  const [savingNote, setSavingNote] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = { page, limit: 20 };
      if (statusFilter) params.status = statusFilter;
      if (requestTypeFilter) params.requestType = requestTypeFilter;
      const res = await adminApi.getTailoringRequests(params);
      setItems(res.data.data.items ?? []);
      setTotalPages(res.data.data.totalPages ?? 1);
      setNewCount(res.data.data.newCount ?? 0);
    } catch {
      toast.error("Không tải được danh sách yêu cầu");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, requestTypeFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await adminApi.updateTailoringRequest(id, { status });
      toast.success("Đã cập nhật trạng thái");
      setSelected((cur) => (cur && cur.id === id ? { ...cur, status } : cur));
      fetchData();
    } catch {
      toast.error("Không cập nhật được");
    }
  };

  const saveNote = async () => {
    if (!selected) return;
    setSavingNote(true);
    try {
      await adminApi.updateTailoringRequest(selected.id, {
        adminNote: selected.adminNote ?? "",
      });
      toast.success("Đã lưu ghi chú");
      fetchData();
    } catch {
      toast.error("Không lưu được ghi chú");
    } finally {
      setSavingNote(false);
    }
  };

  const confirmRemove = async () => {
    if (!deleteId) return;
    try {
      await adminApi.deleteTailoringRequest(deleteId);
      toast.success("Đã xóa");
      setDeleteId(null);
      setSelected(null);
      fetchData();
    } catch {
      toast.error("Không xóa được");
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="Bespoke Atelier"
        title={
          <span className="inline-flex items-center gap-2.5">
            <Scissors className="h-6 w-6 text-bronze" aria-hidden="true" />
            <span>Hòm thư đặt may</span>
            {newCount > 0 && <StatusPill tone="ice">{newCount} mới</StatusPill>}
          </span>
        }
        subtitle="Yêu cầu đặt may cá nhân, đồng phục công ty và áo team building."
        actions={
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={requestTypeFilter}
              onChange={(e) => {
                setPage(1);
                setRequestTypeFilter(e.target.value);
              }}
              className="input w-48"
            >
              <option value="">Tất cả loại yêu cầu</option>
              {Object.entries(REQUEST_TYPES).map(([key, value]) => (
                <option key={key} value={key}>
                  {value.label}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => {
                setPage(1);
                setStatusFilter(e.target.value);
              }}
              className="input w-48"
            >
              <option value="">Tất cả trạng thái</option>
              {Object.entries(STATUS).map(([key, value]) => (
                <option key={key} value={key}>
                  {value.label}
                </option>
              ))}
            </select>
          </div>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-44 rounded-[2px]" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[2px] border border-line bg-surface p-12 text-center">
          <Scissors className="mx-auto mb-3 h-10 w-10 text-fg-muted" aria-hidden="true" />
          <p className="text-sm text-fg-muted">Chưa có yêu cầu đặt may nào</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className="flex flex-col rounded-[2px] border border-line bg-surface p-5 text-left transition-colors hover:border-line-strong hover:bg-elevated"
            >
              <div className="mb-2.5 flex w-full items-start justify-between gap-2">
                <span className="font-display text-lg font-medium text-fg">
                  {item.name}
                </span>
                <StatusPill tone={STATUS[item.status]?.tone ?? "muted"}>
                  {STATUS[item.status]?.label ?? item.status}
                </StatusPill>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm text-fg-secondary">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums">
                  <Phone className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
                  {item.phone}
                </span>
                <StatusPill tone={REQUEST_TYPES[item.requestType]?.tone ?? "muted"}>
                  {REQUEST_TYPES[item.requestType]?.label ?? item.requestType}
                </StatusPill>
              </div>
              {item.requestType === "BULK" && (
                <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-fg-secondary">
                  {item.company && (
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5 text-fg-muted" aria-hidden="true" />
                      {item.company}
                    </span>
                  )}
                  {item.quantity && (
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Users className="h-3.5 w-3.5 text-fg-muted" aria-hidden="true" />
                      {item.quantity} áo
                    </span>
                  )}
                </div>
              )}
              <p className="mt-2.5 line-clamp-2 text-sm text-fg-muted">{item.requirements}</p>
              <span className="mt-3 font-mono text-xs tabular-nums text-fg-muted">
                {formatDate(item.createdAt)}
              </span>
            </button>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >
            Trước
          </Button>
          <span className="font-mono text-xs tabular-nums text-fg-secondary">
            {page} / {totalPages}
          </span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
          >
            Sau
          </Button>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-[120] flex justify-end">
          <div
            className="absolute inset-0 bg-canvas/75 backdrop-blur-sm"
            onClick={() => setSelected(null)}
            aria-hidden="true"
          />
          <div className="relative h-full w-full max-w-md overflow-y-auto border-l border-line bg-surface text-fg shadow-elevated">
            <div className="sticky top-0 flex items-center justify-between border-b border-line bg-elevated px-6 py-4">
              <h3 className="font-display text-xl font-medium text-fg">
                Chi tiết yêu cầu
              </h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Đóng"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-tint hover:text-fg"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="space-y-5 p-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
                  Khách hàng
                </p>
                <p className="mt-1 font-display text-2xl font-medium text-fg">
                  {selected.name}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <a
                  href={`tel:${selected.phone}`}
                  className="inline-flex items-center gap-2 font-mono text-sm font-medium text-bronze hover:underline"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" /> {selected.phone}
                </a>
                {selected.email && (
                  <a
                    href={`mailto:${selected.email}`}
                    className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-fg hover:underline"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" /> {selected.email}
                  </a>
                )}
              </div>
              <div>
                <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
                  Loại yêu cầu
                </p>
                <StatusPill tone={REQUEST_TYPES[selected.requestType]?.tone ?? "muted"}>
                  {REQUEST_TYPES[selected.requestType]?.label ?? selected.requestType}
                </StatusPill>
              </div>
              {selected.requestType === "BULK" && (
                <div className="grid gap-2 rounded-[2px] border border-bronze/35 bg-bronze/10 p-3.5 text-sm text-fg">
                  {selected.company && (
                    <p>
                      <span className="text-bronze">Công ty/đội nhóm:</span>{" "}
                      {selected.company}
                    </p>
                  )}
                  {selected.quantity && (
                    <p>
                      <span className="text-bronze">Số lượng dự kiến:</span>{" "}
                      <span className="font-mono tabular-nums">{selected.quantity}</span> áo
                    </p>
                  )}
                </div>
              )}
              <div>
                <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
                  Yêu cầu
                </p>
                <p className="whitespace-pre-line rounded-[2px] border border-line bg-elevated p-3.5 text-sm leading-relaxed text-fg-secondary">
                  {selected.requirements}
                </p>
              </div>
              <div>
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
                  Trạng thái
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(STATUS).map(([key, value]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => updateStatus(selected.id, key)}
                      className={cn(
                        "min-h-[36px] rounded-[2px] border px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] transition-colors",
                        selected.status === key
                          ? "border-cta bg-cta font-semibold text-cta-fg"
                          : "border-line bg-elevated text-fg-secondary hover:border-line-strong hover:text-fg"
                      )}
                    >
                      {value.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
                  Ghi chú nội bộ
                </p>
                <textarea
                  rows={3}
                  value={selected.adminNote ?? ""}
                  onChange={(e) =>
                    setSelected({ ...selected, adminNote: e.target.value })
                  }
                  placeholder="Ghi chú khi tư vấn khách..."
                  className="input resize-none"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={saveNote}
                  loading={savingNote}
                  className="mt-2.5"
                >
                  {savingNote ? "Đang lưu..." : "Lưu ghi chú"}
                </Button>
              </div>
              <div className="border-t border-line pt-4 font-mono text-xs text-fg-muted">
                Gửi lúc: {formatDate(selected.createdAt)}
              </div>
              <button
                type="button"
                onClick={() => setDeleteId(selected.id)}
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-error hover:underline"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" /> Xóa yêu cầu
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Xóa yêu cầu đặt may"
        message="Bạn có chắc muốn xóa yêu cầu này?"
        onConfirm={confirmRemove}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

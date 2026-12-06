"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminApi } from "@/lib/api";
import { resolveProductImage } from "@/lib/catalog-media";
import { cn, formatDate, formatPrice } from "@/lib/utils";
import { AdminModal, AdminPageHeader, StatusPill, type PillTone } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui";

const statuses = ["", "PENDING", "APPROVED", "REJECTED", "RECEIVED", "REFUNDED", "COMPLETED"];
const labels: Record<string, string> = {
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
  RECEIVED: "Đã nhận hàng",
  REFUNDED: "Đã hoàn tiền",
  COMPLETED: "Hoàn tất",
};

function returnTone(status: string): PillTone {
  switch (status) {
    case "APPROVED":
    case "RECEIVED":
      return "ice";
    case "REFUNDED":
    case "COMPLETED":
      return "emerald";
    case "REJECTED":
      return "rose";
    default:
      return "amber";
  }
}

export default function AdminReturnsPage() {
  const [returns, setReturns] = useState<any[]>([]);
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<any | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [qcGrades, setQcGrades] = useState<Record<string, string>>({});

  const load = () => {
    adminApi
      .getReturns(status ? { status } : undefined)
      .then((res) => setReturns(res.data.data));
  };

  useEffect(() => {
    load();
  }, [status]);

  const selectReturn = (item: any) => {
    setSelected(item);
    const initialGrades: Record<string, string> = {};
    item.items?.forEach((i: any) => {
      const effectiveId =
        i.orderItemId ||
        item.order?.items?.find((o: any) => o.productSlug === i.orderItemProductSlug)
          ?.id ||
        i.orderItemProductSlug;
      initialGrades[effectiveId] = "A";
    });
    setQcGrades(initialGrades);
  };

  const updateStatus = async (id: string, nextStatus: string) => {
    try {
      let gradesPayload = undefined;
      if (nextStatus === "REFUNDED" || nextStatus === "COMPLETED") {
        gradesPayload = selected.items?.map((item: any) => {
          const orderItem = selected.order?.items?.find(
            (o: any) =>
              o.id === item.orderItemId ||
              (item.orderItemProductSlug && o.productSlug === item.orderItemProductSlug)
          );
          const effectiveItemId = item.orderItemId || orderItem?.id;
          return {
            orderItemId: effectiveItemId,
            variantId: orderItem?.variantId,
            quantity: item.quantity,
            grade: qcGrades[effectiveItemId] || "A",
            note: "Kiểm định từ giao diện admin",
          };
        });
      }

      await adminApi.updateReturn(id, {
        status: nextStatus,
        adminNote,
        qcGrades: gradesPayload,
      });
      toast.success("Đã cập nhật yêu cầu");
      setSelected(null);
      setAdminNote("");
      setQcGrades({});
      load();
    } catch {
      toast.error("Không cập nhật được yêu cầu");
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="Reverse Logistics"
        title="Quản lý đổi trả"
        subtitle="Duyệt, từ chối, đánh dấu đã nhận hàng, kiểm định QC Grade A/B/C và hoàn tiền."
      />

      <div className="flex flex-wrap gap-2">
        {statuses.map((item) => (
          <button
            key={item || "all"}
            type="button"
            onClick={() => setStatus(item)}
            className={cn(
              "min-h-[40px] rounded-[2px] border px-4 py-1.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors",
              status === item
                ? "border-cta bg-cta font-semibold text-cta-fg"
                : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
            )}
          >
            {item ? labels[item] : "Tất cả"}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-[2px] border border-line bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="border-b border-line bg-elevated text-left font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {["Mã", "Khách", "Đơn", "Loại", "Lý do", "Trạng thái", "Ngày", ""].map(
                  (head) => (
                    <th key={head} className="px-4 py-3">
                      {head}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {returns.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-fg-muted">
                    Chưa có yêu cầu đổi trả nào
                  </td>
                </tr>
              ) : (
                returns.map((item) => (
                  <tr key={item.id} className="hover:bg-tint">
                    <td className="px-4 py-3 font-mono font-semibold text-bronze">
                      {item.code}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-fg">{item.user?.name}</span>
                      <br />
                      <span className="text-xs text-fg-muted">{item.user?.email}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-fg-secondary">
                      {item.order?.code}
                    </td>
                    <td className="px-4 py-3 text-fg-secondary">
                      {item.type === "RETURN" ? "Trả" : "Đổi"}
                    </td>
                    <td className="px-4 py-3 text-fg-secondary">{item.reason}</td>
                    <td className="px-4 py-3">
                      <StatusPill tone={returnTone(item.status)}>
                        {labels[item.status] ?? item.status}
                      </StatusPill>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-fg-muted">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => selectReturn(item)}
                        className="min-h-[36px] text-xs font-medium text-bronze hover:underline"
                      >
                        Chi tiết
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.code || ""}
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid gap-3 rounded-[2px] border border-line bg-elevated p-4 text-sm md:grid-cols-2">
              <p className="text-fg-secondary">
                <span className="text-fg-muted">Khách:</span>{" "}
                <span className="text-fg">{selected.user?.name}</span>
              </p>
              <p className="text-fg-secondary">
                <span className="text-fg-muted">Đơn:</span>{" "}
                <span className="font-mono text-bronze">{selected.order?.code}</span>
              </p>
              <p className="text-fg-secondary">
                <span className="text-fg-muted">Loại:</span>{" "}
                {selected.type === "RETURN" ? "Trả hàng" : "Đổi hàng"}
              </p>
              <p className="text-fg-secondary">
                <span className="text-fg-muted">Hoàn tiền:</span>{" "}
                <span className="font-mono tabular-nums text-fg">
                  {selected.refundAmount
                    ? formatPrice(Number(selected.refundAmount))
                    : "—"}
                </span>
              </p>
              <p className="text-fg-secondary md:col-span-2">
                <span className="text-fg-muted">Lý do:</span> {selected.reason}
              </p>
              <p className="text-fg-secondary md:col-span-2">
                <span className="text-fg-muted">Mô tả:</span> {selected.description || "—"}
              </p>
            </div>

            {selected.items && selected.items.length > 0 && (
              <div>
                <h3 className="mb-2.5 font-display text-lg font-medium text-fg">
                  Sản phẩm yêu cầu đổi trả
                </h3>
                <div className="space-y-2">
                  {selected.items.map((item: any) => {
                    const orderItem = selected.order?.items?.find(
                      (o: any) =>
                        o.id === item.orderItemId ||
                        (item.orderItemProductSlug &&
                          o.productSlug === item.orderItemProductSlug)
                    );
                    const effectiveItemId =
                      item.orderItemId || orderItem?.id || item.orderItemProductSlug;
                    return (
                      <div
                        key={effectiveItemId}
                        className="flex flex-wrap items-center gap-3 rounded-[2px] border border-line bg-elevated p-3 text-xs"
                      >
                        <img
                          src={resolveProductImage(
                            orderItem?.image,
                            orderItem?.productSlug || orderItem?.productName
                          )}
                          alt={orderItem?.productName || "Item"}
                          className="h-12 w-10 rounded-[2px] border border-line object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-fg">
                            {orderItem?.productName || "Sản phẩm không rõ"}
                          </p>
                          <p className="text-fg-muted">
                            Phân loại: {orderItem?.variantName} | SL:{" "}
                            <span className="font-mono font-semibold text-fg">
                              {item.quantity}
                            </span>
                          </p>
                          {selected.type === "EXCHANGE" &&
                            (item.newSize || item.newColor) && (
                              <p className="mt-0.5 font-medium text-bronze">
                                Đổi sang: {item.newSize ? `Size ${item.newSize}` : ""}{" "}
                                {item.newColor ? `Màu ${item.newColor}` : ""}
                              </p>
                            )}
                        </div>
                        <div className="flex min-w-[165px] flex-col items-end gap-2">
                          <p className="font-mono font-medium tabular-nums text-fg">
                            {orderItem?.price
                              ? formatPrice(Number(orderItem.price))
                              : "—"}
                          </p>

                          {!selected.stockProcessed && (
                            <select
                              value={qcGrades[effectiveItemId] || "A"}
                              onChange={(e) =>
                                setQcGrades({
                                  ...qcGrades,
                                  [effectiveItemId]: e.target.value,
                                })
                              }
                              className="input py-1.5 text-xs"
                            >
                              <option value="A">Nhập kho bán (A)</option>
                              <option value="B">Nhập kho Outlet (B)</option>
                              <option value="C">Tiêu hủy/Lỗi hỏng (C)</option>
                            </select>
                          )}

                          {selected.stockProcessed && selected.qcResults && (
                            <StatusPill tone="ice">
                              Đã QC: Grade{" "}
                              {(selected.qcResults as any[])?.find(
                                (q: any) => q.orderItemId === effectiveItemId
                              )?.grade || "?"}
                            </StatusPill>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {selected.images?.length > 0 && (
              <div className="flex gap-2 overflow-x-auto">
                {selected.images.map((img: string) => (
                  <img
                    key={img}
                    src={resolveProductImage(img)}
                    alt="Return evidence"
                    className="h-20 w-20 rounded-[2px] border border-line object-cover"
                  />
                ))}
              </div>
            )}

            <textarea
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Ghi chú admin..."
              className="input min-h-24"
            />

            <div className="flex flex-wrap gap-2 border-t border-line pt-4">
              {["APPROVED", "REJECTED", "RECEIVED", "REFUNDED", "COMPLETED"].map(
                (next) => (
                  <Button
                    key={next}
                    type="button"
                    size="sm"
                    variant={next === "REJECTED" ? "destructive" : "primary"}
                    onClick={() => updateStatus(selected.id, next)}
                  >
                    {labels[next]}
                  </Button>
                )
              )}
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setSelected(null)}
              >
                Đóng
              </Button>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}

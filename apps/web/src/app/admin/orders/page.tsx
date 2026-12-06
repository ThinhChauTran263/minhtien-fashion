"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { adminApi } from "@/lib/api";
import { resolveProductImage } from "@/lib/catalog-media";
import { cn, formatPrice, formatDate } from "@/lib/utils";
import { DataTable, type Column } from "@/components/admin/data-table";
import {
  AdminModal,
  AdminPageHeader,
  StatusPill,
  orderStatusTone,
} from "@/components/admin/admin-ui";
import { Skeleton } from "@/components/ui";

interface OrderItem {
  id: string;
  productName: string;
  variantName: string;
  image: string;
  price: number;
  quantity: number;
  subtotal: number;
}

interface Order {
  id: string;
  code: string;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  total: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  items: OrderItem[];
}

const statusTabs = [
  { key: "", label: "Tất cả" },
  { key: "PENDING", label: "Chờ xác nhận" },
  { key: "CONFIRMED", label: "Đã xác nhận" },
  { key: "SHIPPING", label: "Đang giao" },
  { key: "DELIVERED", label: "Đã giao" },
  { key: "CANCELLED", label: "Đã huỷ" },
];

const statusLabels: Record<string, string> = {
  PENDING: "Chờ xử lý",
  CONFIRMED: "Đã xác nhận",
  PROCESSING: "Đang xử lý",
  SHIPPING: "Đang giao",
  DELIVERED: "Đã giao",
  CANCELLED: "Đã huỷ",
};

const paymentLabels: Record<string, string> = {
  COD: "COD",
  VNPAY: "VNPay",
  MOMO: "MoMo",
  BANK_TRANSFER: "Chuyển khoản",
};

const paymentStatusLabels: Record<string, string> = {
  PENDING: "Chưa TT",
  PAID: "Đã TT",
  FAILED: "Thất bại",
  REFUNDED: "Hoàn tiền",
};

const nextStatuses: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPING", "CANCELLED"],
  SHIPPING: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = { page, limit: 20 };
      if (statusFilter) params.status = statusFilter;
      const res = await adminApi.getOrders(params);
      setOrders(res.data.data.items);
      setTotalPages(res.data.data.totalPages);
    } catch {
      toast.error("Không thể tải đơn hàng");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      await adminApi.updateOrderStatus(orderId, newStatus);
      toast.success("Đã cập nhật trạng thái đơn");
      fetchOrders();
    } catch {
      toast.error("Không cập nhật được trạng thái");
    } finally {
      setUpdatingId(null);
    }
  };

  const columns: Column<Order>[] = [
    {
      key: "code",
      label: "Mã đơn",
      render: (item) => (
        <button
          type="button"
          onClick={() => setSelectedOrder(item)}
          className="min-h-[36px] font-mono font-semibold text-bronze hover:underline"
        >
          {item.code}
        </button>
      ),
    },
    {
      key: "shippingName",
      label: "Khách hàng",
      render: (item) => <span className="font-medium text-fg">{item.shippingName}</span>,
    },
    {
      key: "shippingPhone",
      label: "SĐT",
      render: (item) => (
        <span className="font-mono text-xs tabular-nums">{item.shippingPhone}</span>
      ),
    },
    {
      key: "total",
      label: "Tổng tiền",
      render: (item) => (
        <span className="font-mono font-semibold tabular-nums text-fg">
          {formatPrice(Number(item.total))}
        </span>
      ),
    },
    {
      key: "paymentMethod",
      label: "Thanh toán",
      render: (item) => (
        <div className="space-y-1 text-xs">
          <div className="text-fg-secondary">
            {paymentLabels[item.paymentMethod] || item.paymentMethod}
          </div>
          <StatusPill tone={item.paymentStatus === "PAID" ? "emerald" : "muted"}>
            {paymentStatusLabels[item.paymentStatus] || item.paymentStatus}
          </StatusPill>
        </div>
      ),
    },
    {
      key: "status",
      label: "Trạng thái",
      render: (item) => (
        <StatusPill tone={orderStatusTone(item.status)}>
          {statusLabels[item.status] || item.status}
        </StatusPill>
      ),
    },
    {
      key: "createdAt",
      label: "Ngày",
      render: (item) => (
        <span className="font-mono text-xs tabular-nums text-fg-muted">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      className: "w-36",
      render: (item) => {
        const available = nextStatuses[item.status] || [];
        if (available.length === 0) return null;
        return (
          <select
            disabled={updatingId === item.id}
            onChange={(e) => {
              if (e.target.value) handleStatusChange(item.id, e.target.value);
              e.target.value = "";
            }}
            defaultValue=""
            aria-label={`Đổi trạng thái đơn ${item.code}`}
            className="min-h-[38px] cursor-pointer rounded-[2px] border border-line bg-surface px-2.5 py-1.5 text-xs text-fg focus:border-line-strong"
          >
            <option value="" disabled>
              Đổi TT
            </option>
            {available.map((s) => (
              <option key={s} value={s}>
                {statusLabels[s]}
              </option>
            ))}
          </select>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="Order Fulfillment"
        title="Quản lý đơn hàng"
        subtitle="Theo dõi thanh toán, cập nhật tiến độ giao nhận và chi tiết đơn."
      />

      <div className="flex flex-wrap gap-2">
        {statusTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setStatusFilter(tab.key);
              setPage(1);
            }}
            className={cn(
              "min-h-[44px] rounded-[2px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors md:min-h-[38px]",
              statusFilter === tab.key
                ? "border-cta bg-cta font-semibold text-cta-fg"
                : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full rounded-[2px]" />
      ) : (
        <DataTable
          columns={columns}
          data={orders}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          emptyMessage="Không có đơn hàng nào"
        />
      )}

      <AdminModal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Đơn hàng #${selectedOrder.code}` : ""}
        maxWidth="max-w-2xl"
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 rounded-[2px] border border-line bg-elevated p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  Khách hàng
                </p>
                <p className="mt-1 font-medium text-fg">{selectedOrder.shippingName}</p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  SĐT
                </p>
                <p className="mt-1 font-mono tabular-nums text-fg">
                  {selectedOrder.shippingPhone}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  Địa chỉ
                </p>
                <p className="mt-1 text-fg-secondary">{selectedOrder.shippingAddress}</p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  Trạng thái
                </p>
                <div className="mt-1">
                  <StatusPill tone={orderStatusTone(selectedOrder.status)}>
                    {statusLabels[selectedOrder.status] || selectedOrder.status}
                  </StatusPill>
                </div>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  Tổng tiền
                </p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-fg">
                  {formatPrice(Number(selectedOrder.total))}
                </p>
              </div>
            </div>

            <div>
              <h4 className="mb-3 font-display text-lg font-medium text-fg">Sản phẩm</h4>
              <div className="space-y-2.5">
                {selectedOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-[2px] border border-line bg-elevated p-3"
                  >
                    <img
                      src={resolveProductImage(item.image, item.productName)}
                      alt={item.productName}
                      className="h-14 w-11 shrink-0 rounded-[2px] border border-line object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-fg">
                        {item.productName}
                      </p>
                      <p className="font-mono text-xs text-fg-muted">
                        {item.variantName} × {item.quantity}
                      </p>
                    </div>
                    <p className="font-mono text-sm font-semibold tabular-nums text-fg">
                      {formatPrice(Number(item.subtotal))}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}

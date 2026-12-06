"use client";

import { useCallback, useEffect, useState } from "react";
import { Ban, Plus, Search, X, History } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import { formatDate } from "@/lib/customer-utils";
import { AdminModal, AdminPageHeader, StatusPill, type PillTone } from "@/components/admin/admin-ui";
import { Button, Skeleton } from "@/components/ui";

type Customer = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
};

type GiftCard = {
  id: string;
  code: string;
  amount: string | number;
  balance: string | number;
  status: "ACTIVE" | "USED" | "EXPIRED" | "CANCELLED";
  source: string;
  recipientEmail?: string | null;
  expiresAt: string;
  beneficiary?: Customer | null;
};

const sourceOptions = [
  { value: "ADMIN_GRANT", label: "Quà tặng" },
  { value: "COMPENSATION", label: "Bồi hoàn" },
  { value: "CUSTOMER_SERVICE", label: "CSKH" },
  { value: "REFUND", label: "Hoàn tiền" },
  { value: "PROMOTION", label: "Khuyến mãi" },
];

const statusOptions = [
  { key: "", label: "Tất cả" },
  { key: "active", label: "Còn hiệu lực" },
  { key: "used", label: "Đã dùng hết" },
  { key: "expired", label: "Hết hạn" },
  { key: "cancelled", label: "Đã hủy" },
];

type LedgerTransaction = {
  id: string;
  type: string;
  amount: number | string;
  balanceBefore: number | string;
  balanceAfter: number | string;
  note?: string;
  createdAt: string;
  user?: Customer | null;
  order?: { id: string; code: string; total: string | number } | null;
};

function cardStatusTone(status: GiftCard["status"]): PillTone {
  switch (status) {
    case "ACTIVE":
      return "emerald";
    case "USED":
      return "ice";
    case "EXPIRED":
      return "amber";
    case "CANCELLED":
      return "rose";
  }
}

export default function AdminGiftCardsPage() {
  const [items, setItems] = useState<GiftCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [userQuery, setUserQuery] = useState("");
  const [users, setUsers] = useState<Customer[]>([]);
  const [selectedUser, setSelectedUser] = useState<Customer | null>(null);
  const [form, setForm] = useState({
    amount: "200000",
    recipientEmail: "",
    recipientName: "",
    message: "",
    expiresAt: "",
    source: "ADMIN_GRANT",
    internalNote: "",
    sendEmail: true,
  });

  const [ledgerCard, setLedgerCard] = useState<GiftCard | null>(null);
  const [ledgerLoading, setLedgerLoading] = useState(false);
  const [ledgerData, setLedgerData] = useState<LedgerTransaction[]>([]);

  const [cancelCardTarget, setCancelCardTarget] = useState<GiftCard | null>(null);
  const [cancelReason, setCancelReason] = useState("Admin cancelled");
  const [cancelling, setCancelling] = useState(false);

  const fetchLedger = async (card: GiftCard) => {
    setLedgerCard(card);
    setLedgerLoading(true);
    try {
      const res = await api.get(`/admin/gift-cards/${card.id}/transactions`);
      setLedgerData(res.data.data);
    } catch {
      toast.error("Không thể tải lịch sử giao dịch");
    } finally {
      setLedgerLoading(false);
    }
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/gift-cards", {
        params: { ...(status ? { status } : {}), ...(query ? { q: query } : {}) },
      });
      setItems(res.data.data.items);
    } catch {
      toast.error("Không thể tải danh sách gift card");
    } finally {
      setLoading(false);
    }
  }, [query, status]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (userQuery.trim().length < 2) {
      setUsers([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const res = await api.get("/admin/users", { params: { q: userQuery, limit: 8 } });
        setUsers(res.data.data.items);
      } catch {
        setUsers([]);
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [userQuery]);

  const createGiftCard = async (event: React.FormEvent) => {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!Number.isInteger(amount) || amount <= 0) {
      toast.error("Mệnh giá không hợp lệ");
      return;
    }

    setSaving(true);
    try {
      await api.post("/admin/gift-cards", {
        amount,
        beneficiaryUserId: selectedUser?.id,
        recipientEmail: selectedUser ? undefined : form.recipientEmail || undefined,
        recipientName: selectedUser ? undefined : form.recipientName || undefined,
        message: form.message || undefined,
        expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : undefined,
        source: form.source,
        internalNote: form.internalNote || undefined,
        sendEmail: form.sendEmail,
      });
      toast.success("Đã tạo gift card");
      setSelectedUser(null);
      setUserQuery("");
      setForm((current) => ({
        ...current,
        recipientEmail: "",
        recipientName: "",
        message: "",
        internalNote: "",
      }));
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Không tạo được gift card");
    } finally {
      setSaving(false);
    }
  };

  const confirmCancelCard = async () => {
    if (!cancelCardTarget) return;
    setCancelling(true);
    try {
      await api.patch(`/admin/gift-cards/${cancelCardTarget.id}/deactivate`, {
        reason: cancelReason.trim() || "Admin cancelled",
      });
      toast.success("Đã hủy gift card");
      setCancelCardTarget(null);
      fetchData();
    } catch {
      toast.error("Không hủy được gift card");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="Gift Ledger"
        title="Gift Cards"
        subtitle="Tạo thẻ quà tặng cá nhân, gắn người thụ hưởng và theo dõi sổ cái số dư."
      />

      <form
        onSubmit={createGiftCard}
        className="rounded-[2px] border border-line bg-surface p-5 md:p-6"
      >
        <div className="mb-4 flex items-center gap-2 font-display text-lg font-medium text-fg">
          <Plus className="h-4 w-4 text-bronze" aria-hidden="true" />
          <span>Tạo gift card</span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-fg-secondary">Mệnh giá</span>
            <input
              className="input font-mono tabular-nums"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              inputMode="numeric"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-fg-secondary">Nguồn</span>
            <select
              className="input"
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
            >
              {sourceOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-fg-secondary">Hết hạn</span>
            <input
              className="input"
              type="date"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            />
          </label>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="relative">
            <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
              Tài khoản thụ hưởng
            </label>
            {selectedUser ? (
              <div className="flex min-h-[44px] items-center justify-between rounded-[2px] border border-bronze/40 bg-bronze/10 px-3.5 py-2 text-sm text-fg">
                <span>
                  <b>{selectedUser.name}</b> · {selectedUser.email}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="rounded-[2px] p-1 text-fg-secondary hover:bg-tint hover:text-fg"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
                    aria-hidden="true"
                  />
                  <input
                    className="input pl-10"
                    placeholder="Tìm tên, email, SĐT customer"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                  />
                </div>
                {users.length > 0 && (
                  <div className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-[2px] border border-line-strong bg-surface shadow-elevated">
                    {users.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => {
                          setSelectedUser(user);
                          setUsers([]);
                          setUserQuery("");
                        }}
                        className="block w-full px-3.5 py-2.5 text-left text-sm text-fg hover:bg-tint"
                      >
                        <b>{user.name}</b>
                        <br />
                        <span className="text-xs text-fg-muted">
                          {user.email}
                          {user.phone ? ` · ${user.phone}` : ""}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
            <p className="mt-1.5 text-xs text-fg-muted">
              Chọn user để gắn trực tiếp vào tài khoản; để trống nếu gửi qua email.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-fg-secondary">Email nhận</span>
              <input
                className="input"
                type="email"
                disabled={!!selectedUser}
                value={form.recipientEmail}
                onChange={(e) => setForm({ ...form, recipientEmail: e.target.value })}
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-fg-secondary">Tên người nhận</span>
              <input
                className="input"
                disabled={!!selectedUser}
                value={form.recipientName}
                onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
              />
            </label>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-fg-secondary">Lời nhắn</span>
            <textarea
              className="input min-h-20 resize-none"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              maxLength={500}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-fg-secondary">Ghi chú nội bộ *</span>
            <textarea
              className="input min-h-20 resize-none"
              value={form.internalNote}
              onChange={(e) => setForm({ ...form, internalNote: e.target.value })}
              maxLength={500}
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm text-fg-secondary">
            <input
              type="checkbox"
              checked={form.sendEmail}
              onChange={(e) => setForm({ ...form, sendEmail: e.target.checked })}
              className="h-4 w-4 accent-bronze"
            />
            <span>Gửi email nếu có email người nhận</span>
          </label>
          <Button type="submit" loading={saving}>
            {saving ? "Đang tạo..." : "Tạo gift card"}
          </Button>
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        {statusOptions.map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => setStatus(option.key)}
            className={cn(
              "min-h-[40px] rounded-[2px] border px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors",
              status === option.key
                ? "border-cta bg-cta font-semibold text-cta-fg"
                : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
            )}
          >
            {option.label}
          </button>
        ))}
        <div className="relative ml-auto min-w-[240px]">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
            aria-hidden="true"
          />
          <input
            className="input pl-10"
            placeholder="Tìm mã, email, user"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full rounded-[2px]" />
      ) : (
        <div className="overflow-hidden rounded-[2px] border border-line bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line bg-elevated text-left font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  <th className="px-4 py-3">Mã</th>
                  <th className="px-4 py-3">Mệnh giá</th>
                  <th className="px-4 py-3">Số dư</th>
                  <th className="px-4 py-3">Thụ hưởng</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">HSD</th>
                  <th className="px-4 py-3 text-right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((card) => (
                  <tr key={card.id} className="hover:bg-tint">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-bronze">
                      {card.code}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-fg-secondary">
                      {formatPrice(Number(card.amount))}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold tabular-nums text-fg">
                      {formatPrice(Number(card.balance))}
                    </td>
                    <td className="px-4 py-3">
                      {card.beneficiary ? (
                        <>
                          <b className="text-fg">{card.beneficiary.name}</b>
                          <br />
                          <span className="text-xs text-fg-muted">
                            {card.beneficiary.email}
                          </span>
                        </>
                      ) : (
                        <span className="text-fg-muted">
                          {card.recipientEmail || "Chưa gắn user"}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill tone={cardStatusTone(card.status)}>
                        {card.status}
                      </StatusPill>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-fg-muted">
                      {formatDate(card.expiresAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => fetchLedger(card)}
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-tint hover:text-fg"
                          title="Xem lịch sử (Ledger)"
                        >
                          <History className="h-4 w-4" aria-hidden="true" />
                        </button>
                        {card.status !== "CANCELLED" && (
                          <button
                            type="button"
                            onClick={() => {
                              setCancelCardTarget(card);
                              setCancelReason("Admin cancelled");
                            }}
                            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-error-light hover:text-error"
                            title="Hủy gift card"
                          >
                            <Ban className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Ledger Modal */}
      <AdminModal
        open={Boolean(ledgerCard)}
        onClose={() => setLedgerCard(null)}
        title="Lịch sử giao dịch (Ledger)"
        subtitle={ledgerCard ? `Mã thẻ: ${ledgerCard.code}` : undefined}
        maxWidth="max-w-2xl"
      >
        {ledgerLoading ? (
          <Skeleton className="h-40 w-full rounded-[2px]" />
        ) : ledgerData.length === 0 ? (
          <p className="py-10 text-center text-sm text-fg-muted">Không có giao dịch nào</p>
        ) : (
          <div className="space-y-3">
            {ledgerData.map((tx) => (
              <div
                key={tx.id}
                className="flex flex-col justify-between gap-3 rounded-[2px] border border-line bg-elevated p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <StatusPill
                      tone={
                        tx.type === "ISSUE"
                          ? "emerald"
                          : tx.type === "USE"
                          ? "rose"
                          : tx.type === "REDEEM"
                          ? "ice"
                          : "muted"
                      }
                    >
                      {tx.type}
                    </StatusPill>
                    <span className="font-mono text-xs tabular-nums text-fg-muted">
                      {new Date(tx.createdAt).toLocaleString("vi-VN")}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-fg">
                    {tx.type === "USE"
                      ? "Sử dụng thanh toán"
                      : tx.type === "ISSUE"
                      ? "Phát hành thẻ"
                      : tx.type === "REDEEM"
                      ? "Gắn thẻ vào tài khoản"
                      : tx.type === "CANCEL"
                      ? "Hủy thẻ"
                      : "Khác"}
                  </p>
                  {tx.note && (
                    <p className="mt-1 text-xs text-fg-secondary">Ghi chú: {tx.note}</p>
                  )}
                  {tx.order && (
                    <p className="mt-1 text-xs text-fg-secondary">
                      Đơn hàng: <span className="font-mono text-bronze">{tx.order.code}</span>
                    </p>
                  )}
                  {tx.user && (
                    <p className="mt-1 text-xs text-fg-muted">
                      User: {tx.user.name} ({tx.user.email})
                    </p>
                  )}
                </div>
                <div className="text-right font-mono tabular-nums">
                  <div
                    className={cn(
                      "font-semibold",
                      tx.type === "USE"
                        ? "text-error"
                        : tx.type === "ISSUE"
                        ? "text-success"
                        : "text-fg"
                    )}
                  >
                    {tx.type === "USE" ? "-" : tx.type === "ISSUE" ? "+" : ""}
                    {formatPrice(Number(tx.amount))}
                  </div>
                  <div className="mt-1 text-xs text-fg-muted">
                    Số dư:{" "}
                    <span className="line-through">
                      {formatPrice(Number(tx.balanceBefore))}
                    </span>{" "}
                    →{" "}
                    <span className="font-semibold text-fg">
                      {formatPrice(Number(tx.balanceAfter))}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminModal>

      {/* Cancel Gift Card Modal */}
      <AdminModal
        open={Boolean(cancelCardTarget)}
        onClose={() => setCancelCardTarget(null)}
        title="Hủy Gift Card"
        subtitle={cancelCardTarget?.code}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-fg-secondary">
              Lý do hủy gift card
            </span>
            <input
              className="input"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
            />
          </label>
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCancelCardTarget(null)}
            >
              Đóng
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmCancelCard}
              loading={cancelling}
            >
              Xác nhận hủy
            </Button>
          </div>
        </div>
      </AdminModal>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { Edit, Lock, Plus, Search, Trash2, Unlock } from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import { formatDate, formatPrice } from "@/lib/utils";
import { DataTable, type Column } from "@/components/admin/data-table";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import {
  AdminModal,
  AdminPageHeader,
  StatusPill,
  orderStatusTone,
} from "@/components/admin/admin-ui";
import { Button, Skeleton } from "@/components/ui";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  isLocked: boolean;
  lockedAt: string | null;
  lockReason: string | null;
  deletedAt: string | null;
  createdAt: string;
  _count: { orders: number };
}

interface CustomerDetail extends Customer {
  orders: Array<{
    id: string;
    code: string;
    total: number;
    status: string;
    createdAt: string;
  }>;
}

type FormState = {
  id?: string;
  name: string;
  email: string;
  phone: string;
  password: string;
};

const emptyForm: FormState = { name: "", email: "", phone: "", password: "" };

const statusLabels: Record<string, string> = {
  PENDING: "Chờ xử lý",
  CONFIRMED: "Đã xác nhận",
  PROCESSING: "Đang xử lý",
  SHIPPING: "Đang giao",
  DELIVERED: "Đã giao",
  CANCELLED: "Đã hủy",
};

export default function AdminCustomersPage() {
  const currentUser = useAuthStore((s) => s.user);
  const isAdmin = currentUser?.role === "ADMIN";

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [lockFilter, setLockFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);

  const [lockModalOpen, setLockModalOpen] = useState(false);
  const [lockTarget, setLockTarget] = useState<Customer | null>(null);
  const [lockReason, setLockReason] = useState("");
  const [locking, setLocking] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = { page, limit: 20 };
      if (search) params.q = search;
      if (lockFilter) params.locked = lockFilter;
      const res = await adminApi.getUsers(params);
      setCustomers(res.data.data.items);
      setTotalPages(res.data.data.totalPages);
    } catch {
      toast.error("Không thể tải danh sách khách hàng");
    } finally {
      setLoading(false);
    }
  }, [lockFilter, page, search]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const viewDetail = async (id: string) => {
    setDetailLoading(true);
    try {
      const res = await adminApi.getUser(id);
      setSelectedCustomer(res.data.data);
    } catch {
      toast.error("Không thể tải chi tiết khách hàng");
    } finally {
      setDetailLoading(false);
    }
  };

  const openCreate = () => {
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setForm({
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone ?? "",
      password: "",
    });
    setFormOpen(true);
  };

  const saveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
        password: form.password || undefined,
      };
      if (form.id) await adminApi.updateUser(form.id, payload);
      else await adminApi.createUser(payload);
      toast.success(form.id ? "Đã cập nhật khách hàng" : "Đã tạo khách hàng");
      setFormOpen(false);
      fetchCustomers();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Không lưu được khách hàng");
    } finally {
      setSaving(false);
    }
  };

  const openLockModal = (customer: Customer) => {
    setLockTarget(customer);
    setLockReason("");
    setLockModalOpen(true);
  };

  const confirmLock = async () => {
    if (!lockTarget) return;
    setLocking(true);
    try {
      await adminApi.lockUser(lockTarget.id, lockReason || "Vi phạm quy định");
      toast.success(`Đã khóa tài khoản ${lockTarget.email}`);
      setLockModalOpen(false);
      setLockTarget(null);
      fetchCustomers();
    } catch {
      toast.error("Không khóa được tài khoản");
    } finally {
      setLocking(false);
    }
  };

  const unlockCustomer = async (customer: Customer) => {
    try {
      await adminApi.unlockUser(customer.id);
      toast.success("Đã mở khóa tài khoản");
      fetchCustomers();
    } catch {
      toast.error("Không mở khóa được tài khoản");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteUser(deleteTarget.id);
      toast.success("Đã xóa mềm khách hàng");
      setDeleteTarget(null);
      fetchCustomers();
    } catch {
      toast.error("Không xóa được khách hàng");
    } finally {
      setDeleting(false);
    }
  };

  const columns: Column<Customer>[] = [
    {
      key: "name",
      label: "Tên",
      render: (item) => (
        <button
          type="button"
          onClick={() => viewDetail(item.id)}
          className="font-medium text-bronze hover:underline"
        >
          {item.name}
        </button>
      ),
    },
    { key: "email", label: "Email" },
    {
      key: "phone",
      label: "SĐT",
      render: (item) => (
        <span className="font-mono text-xs tabular-nums">{item.phone || "—"}</span>
      ),
    },
    {
      key: "orders",
      label: "Số đơn",
      render: (item) => (
        <span className="font-mono font-semibold tabular-nums text-fg">
          {item._count.orders}
        </span>
      ),
    },
    {
      key: "status",
      label: "Trạng thái",
      render: (item) => (
        <StatusPill tone={item.isLocked ? "rose" : "emerald"}>
          {item.isLocked ? "Đã khóa" : "Hoạt động"}
        </StatusPill>
      ),
    },
    {
      key: "createdAt",
      label: "Ngày tham gia",
      render: (item) => (
        <span className="font-mono text-xs tabular-nums text-fg-muted">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      className: "text-right",
      render: (item) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => openEdit(item)}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-tint hover:text-fg"
            title="Sửa"
          >
            <Edit className="h-4 w-4" aria-hidden="true" />
          </button>
          {item.isLocked ? (
            <button
              type="button"
              onClick={() => unlockCustomer(item)}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-success-light hover:text-success"
              title="Mở khóa"
            >
              <Unlock className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openLockModal(item)}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-error-light hover:text-error"
              title="Khóa"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => setDeleteTarget(item)}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-error-light hover:text-error"
              title="Xóa mềm"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="CRM Directory"
        title="Quản lý khách hàng"
        subtitle="Tạo, chỉnh sửa, khóa hoặc mở tài khoản khách hàng."
        actions={
          <Button type="button" onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Thêm khách hàng</span>
          </Button>
        }
      />

      <div className="flex flex-wrap gap-3">
        <form onSubmit={handleSearch} className="flex min-w-[260px] max-w-md flex-1 gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm theo tên, email, SĐT..."
              className="input pl-10"
            />
          </div>
          <Button type="submit">Tìm</Button>
        </form>
        <select
          value={lockFilter}
          onChange={(e) => {
            setPage(1);
            setLockFilter(e.target.value);
          }}
          className="input w-48"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="false">Hoạt động</option>
          <option value="true">Đã khóa</option>
        </select>
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full rounded-[2px]" />
      ) : (
        <DataTable
          columns={columns}
          data={customers}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          emptyMessage="Không tìm thấy khách hàng nào"
        />
      )}

      {/* Create / Edit Modal */}
      <AdminModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={form.id ? "Cập nhật khách hàng" : "Thêm khách hàng"}
      >
        <form onSubmit={saveCustomer} className="space-y-4">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-fg-secondary">Họ tên</span>
            <input
              required
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-fg-secondary">Email</span>
            <input
              required
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-fg-secondary">Số điện thoại</span>
            <input
              className="input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-fg-secondary">
              Mật khẩu {form.id ? "mới" : ""}
            </span>
            <input
              type="password"
              className="input"
              required={!form.id}
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={form.id ? "Để trống nếu không đổi" : "Tối thiểu 6 ký tự"}
            />
          </label>
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button type="button" variant="secondary" onClick={() => setFormOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" loading={saving}>
              {saving ? "Đang lưu..." : "Lưu"}
            </Button>
          </div>
        </form>
      </AdminModal>

      {/* Lock Account Modal */}
      <AdminModal
        open={lockModalOpen && Boolean(lockTarget)}
        onClose={() => setLockModalOpen(false)}
        title="Khóa tài khoản"
        subtitle={lockTarget?.email}
        maxWidth="max-w-md"
      >
        {lockTarget && (
          <div className="space-y-4">
            <p className="text-sm text-fg-secondary">
              Tài khoản <span className="font-mono text-fg">{lockTarget.email}</span> sẽ
              không thể đăng nhập sau khi bị khóa.
            </p>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Lý do khóa <span className="text-error">*</span>
              </label>
              <textarea
                value={lockReason}
                onChange={(e) => setLockReason(e.target.value)}
                rows={3}
                placeholder="Nhập lý do khóa tài khoản..."
                className="input resize-none"
                autoFocus
              />
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {[
                  "Vi phạm quy định",
                  "Spam/lừa đảo",
                  "Yêu cầu từ khách hàng",
                  "Tài khoản trùng lặp",
                ].map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setLockReason(reason)}
                    className="min-h-[34px] rounded-[2px] border border-line bg-elevated px-3 py-1 text-xs text-fg-secondary transition-colors hover:border-error/40 hover:text-error"
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setLockModalOpen(false)}
              >
                Hủy
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={confirmLock}
                disabled={!lockReason.trim()}
                loading={locking}
              >
                {locking ? "Đang khóa..." : "Xác nhận khóa"}
              </Button>
            </div>
          </div>
        )}
      </AdminModal>

      {/* Customer Detail Modal */}
      <AdminModal
        open={Boolean(selectedCustomer || detailLoading)}
        onClose={() => setSelectedCustomer(null)}
        title="Chi tiết khách hàng"
        maxWidth="max-w-2xl"
      >
        {detailLoading ? (
          <Skeleton className="h-48 w-full rounded-[2px]" />
        ) : selectedCustomer ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 rounded-[2px] border border-line bg-elevated p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  Tên
                </p>
                <p className="mt-1 font-medium text-fg">{selectedCustomer.name}</p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  Email
                </p>
                <p className="mt-1 text-fg">{selectedCustomer.email}</p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  SĐT
                </p>
                <p className="mt-1 font-mono tabular-nums text-fg">
                  {selectedCustomer.phone || "—"}
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  Ngày tham gia
                </p>
                <p className="mt-1 font-mono tabular-nums text-fg">
                  {formatDate(selectedCustomer.createdAt)}
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  Tổng đơn hàng
                </p>
                <p className="mt-1 font-mono font-semibold tabular-nums text-bronze">
                  {selectedCustomer._count.orders}
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  Trạng thái
                </p>
                <p className="mt-1 text-fg">
                  {selectedCustomer.isLocked
                    ? `Đã khóa${selectedCustomer.lockReason ? `: ${selectedCustomer.lockReason}` : ""}`
                    : "Hoạt động"}
                </p>
              </div>
            </div>

            <div>
              <h4 className="mb-3 font-display text-lg font-medium text-fg">
                Lịch sử đơn hàng
              </h4>
              {selectedCustomer.orders.length === 0 ? (
                <p className="text-sm text-fg-muted">Chưa có đơn hàng nào</p>
              ) : (
                <div className="space-y-2">
                  {selectedCustomer.orders.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between rounded-[2px] border border-line bg-elevated p-3.5 text-sm"
                    >
                      <div>
                        <span className="font-mono font-semibold text-bronze">
                          {order.code}
                        </span>
                        <span className="ml-3 font-mono text-xs tabular-nums text-fg-muted">
                          {formatDate(order.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusPill tone={orderStatusTone(order.status)}>
                          {statusLabels[order.status] || order.status}
                        </StatusPill>
                        <span className="font-mono font-semibold tabular-nums text-fg">
                          {formatPrice(Number(order.total))}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa mềm khách hàng"
        message={
          deleteTarget
            ? `Xóa mềm khách hàng ${deleteTarget.email}? Tài khoản sẽ không thể đăng nhập.`
            : ""
        }
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}

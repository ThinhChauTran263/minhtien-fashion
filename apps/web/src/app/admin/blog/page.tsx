"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { formatDate } from "@/lib/customer-utils";
import { AdminPageHeader, StatusPill } from "@/components/admin/admin-ui";
import { Skeleton } from "@/components/ui";

export default function AdminBlogPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/blog/posts");
      setItems(res.data.data.items);
    } catch {
      toast.error("Không tải được danh sách bài viết");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/blog/posts/${deleteId}`);
      toast.success("Đã xóa bài viết");
      setDeleteId(null);
      fetchData();
    } catch {
      toast.error("Không xóa được bài viết");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="Editorial Journal"
        title="Quản lý Blog"
        subtitle="Xuất bản lookbook, cẩm nang chất liệu và bài viết SEO."
        actions={
          <Link href="/admin/blog/new" className="btn-primary">
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            Viết bài
          </Link>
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
                  <th className="px-4 py-3">Tiêu đề</th>
                  <th className="px-4 py-3">Danh mục</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Lượt xem</th>
                  <th className="px-4 py-3">Ngày</th>
                  <th className="w-24 px-4 py-3 text-right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-fg-muted">
                      Chưa có bài viết nào
                    </td>
                  </tr>
                ) : (
                  items.map((p) => (
                    <tr key={p.id} className="hover:bg-tint">
                      <td className="max-w-xs truncate px-4 py-3 font-medium text-fg">
                        {p.title}
                      </td>
                      <td className="px-4 py-3 text-fg-secondary">
                        {p.category?.name || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill tone={p.isPublished ? "emerald" : "muted"}>
                          {p.isPublished ? "Đã đăng" : "Nháp"}
                        </StatusPill>
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-fg-secondary">
                        {p.viewCount}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-fg-muted">
                        {formatDate(p.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Link
                            href={`/admin/blog/${p.id}/edit`}
                            aria-label="Sửa bài viết"
                            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-tint hover:text-bronze"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteId(p.id)}
                            aria-label="Xóa bài viết"
                            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary hover:bg-error-light hover:text-error"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Xoá bài viết"
        message="Bạn có chắc muốn xoá bài viết này?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}

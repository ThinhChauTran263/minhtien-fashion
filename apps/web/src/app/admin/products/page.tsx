"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "@/lib/api";
import { resolveProductImage } from "@/lib/catalog-media";
import { formatPrice } from "@/lib/utils";
import { DataTable, type Column } from "@/components/admin/data-table";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { AdminPageHeader, StatusPill } from "@/components/admin/admin-ui";
import { Button, Skeleton } from "@/components/ui";

interface Product {
  id: string;
  slug?: string;
  name: string;
  thumbnail: string;
  basePrice: number;
  salePrice: number | null;
  isActive: boolean;
  category: { name: string } | null;
  variants: Array<{ stock: number }>;
}

export default function AdminProductsPage() {
  const t = useTranslations("admin.products");
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = { page, limit: 20 };
      if (search) params.q = search;
      const res = await adminApi.getProducts(params);
      setProducts(res.data.data.items);
      setTotalPages(res.data.data.totalPages);
    } catch {
      toast.error("Không thể tải danh sách sản phẩm");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await adminApi.deleteProduct(deleteId);
      toast.success("Đã xóa sản phẩm");
      setDeleteId(null);
      fetchProducts();
    } catch {
      toast.error("Không xóa được sản phẩm");
    } finally {
      setDeleting(false);
    }
  };

  const columns: Column<Product>[] = [
    {
      key: "thumbnail",
      label: t("image"),
      className: "w-16",
      render: (item) => (
        <img
          src={resolveProductImage(item.thumbnail, item.slug || item.name)}
          alt={item.name}
          className="h-12 w-10 rounded-[2px] border border-line object-cover"
        />
      ),
    },
    {
      key: "name",
      label: t("name"),
      render: (item) => (
        <span className="line-clamp-1 font-medium text-fg">{item.name}</span>
      ),
    },
    {
      key: "category",
      label: t("category"),
      render: (item) => item.category?.name || t("noCategory"),
    },
    {
      key: "basePrice",
      label: t("price"),
      render: (item) => (
        <div className="font-mono tabular-nums">
          {item.salePrice ? (
            <>
              <span className="font-semibold text-bronze">
                {formatPrice(Number(item.salePrice))}
              </span>
              <span className="block text-xs text-fg-muted line-through">
                {formatPrice(Number(item.basePrice))}
              </span>
            </>
          ) : (
            <span className="font-medium text-fg">
              {formatPrice(Number(item.basePrice))}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "stock",
      label: t("stock"),
      render: (item) => {
        const total = item.variants.reduce((sum, variant) => sum + variant.stock, 0);
        return (
          <span
            className={
              total === 0
                ? "font-mono font-semibold tabular-nums text-error"
                : total <= 5
                ? "font-mono font-semibold tabular-nums text-warning"
                : "font-mono tabular-nums text-fg"
            }
          >
            {total}
          </span>
        );
      },
    },
    {
      key: "isActive",
      label: t("status"),
      render: (item) => (
        <StatusPill tone={item.isActive ? "emerald" : "muted"}>
          {item.isActive ? t("active") : t("hidden")}
        </StatusPill>
      ),
    },
    {
      key: "actions",
      label: "",
      className: "w-24 text-right",
      render: (item) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            href={`/admin/products/${item.id}`}
            aria-label={t("name")}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary transition-colors hover:bg-tint hover:text-bronze"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setDeleteId(item.id)}
            aria-label={t("deleteConfirm")}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-fg-secondary transition-colors hover:bg-error-light hover:text-error"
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
        overline="Catalog"
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <Link href="/admin/products/new" className="btn-primary">
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            {t("addProduct")}
          </Link>
        }
      />

      <form onSubmit={handleSearch} className="flex max-w-md gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="input pl-10"
          />
        </div>
        <Button type="submit">{t("search")}</Button>
      </form>

      {loading ? (
        <Skeleton className="h-72 w-full rounded-[2px]" />
      ) : (
        <DataTable
          columns={columns}
          data={products}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          emptyMessage={t("noProducts")}
        />
      )}

      <ConfirmDialog
        open={!!deleteId}
        title={t("deleteTitle")}
        message={t("deleteDescription")}
        confirmLabel={t("deleteConfirm")}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminApi, categoryApi } from "@/lib/api";
import { ProductImageUploader } from "@/components/admin/product-image-uploader";
import { Button, Skeleton } from "@/components/ui";

const variantSchema = z.object({
  id: z.string().optional(),
  size: z.enum(["XS", "S", "M", "L", "XL", "XXL", "XXXL"]),
  color: z.string().min(1, "Nhập tên màu"),
  colorHex: z.string().min(4, "Chọn mã màu"),
  stock: z.coerce.number().int().min(0, "Tồn kho >= 0"),
});

const productFormSchema = z.object({
  name: z.string().min(2, "Tên sản phẩm tối thiểu 2 ký tự"),
  description: z.string().min(1, "Nhập mô tả"),
  shortDesc: z.string().optional(),
  categoryId: z.string().min(1, "Chọn danh mục"),
  collarType: z.enum(["CO_CO", "CO_TRON"]),
  material: z.string().optional(),
  basePrice: z.coerce.number().int().min(1, "Nhập giá gốc"),
  salePrice: z.coerce.number().int().min(0).optional(),
  images: z.array(z.string().min(1, "URL ảnh không hợp lệ")).min(1, "Thêm ít nhất 1 ảnh"),
  isFeatured: z.boolean().default(false),
  variants: z.array(variantSchema).min(1, "Thêm ít nhất 1 biến thể"),
});

type ProductFormData = z.infer<typeof productFormSchema>;

export function ProductForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(Boolean(productId));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      collarType: "CO_TRON",
      isFeatured: false,
      images: [],
      variants: [{ size: "M", color: "", colorHex: "#000000", stock: 0 }],
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "variants",
  });

  useEffect(() => {
    categoryApi
      .getAll()
      .then((res) => setCategories(res.data.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!productId) return;
    let cancelled = false;
    setLoading(true);
    adminApi
      .getProduct(productId)
      .then(({ data }) => {
        if (cancelled) return;
        const product = data.data;
        const nextImages = product.images?.length
          ? product.images
          : product.thumbnail
          ? [product.thumbnail]
          : [];
        setImages(nextImages);
        const mappedVariants = (product.variants ?? []).map((variant: any) => ({
          id: variant.id,
          size: variant.size,
          color: variant.color,
          colorHex: variant.colorHex,
          stock: Number(variant.stock ?? 0),
        }));
        reset({
          name: product.name ?? "",
          description: product.description ?? "",
          shortDesc: product.shortDesc ?? "",
          categoryId: product.categoryId ?? "",
          collarType: product.collarType ?? "CO_TRON",
          material: product.material ?? "",
          basePrice: Number(product.basePrice ?? 0),
          salePrice: product.salePrice ? Number(product.salePrice) : undefined,
          images: nextImages,
          isFeatured: Boolean(product.isFeatured),
          variants: mappedVariants,
        });
        replace(mappedVariants);
      })
      .catch(() => setError("Không tải được sản phẩm"))
      .finally(() => setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [productId, replace, reset]);

  useEffect(() => {
    setValue("images", images, { shouldValidate: true });
  }, [images, setValue]);

  const onSubmit = async (data: ProductFormData) => {
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        ...data,
        thumbnail: data.images[0] || "",
        tags: [],
        salePrice: data.salePrice || undefined,
      };
      if (productId) {
        await adminApi.updateProduct(productId, payload);
        toast.success("Đã cập nhật sản phẩm");
      } else {
        await adminApi.createProduct({ ...payload, isActive: true });
        toast.success("Đã tạo sản phẩm");
      }
      router.push("/admin/products");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Có lỗi xảy ra khi lưu sản phẩm"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl space-y-6">
        <Skeleton className="h-14 w-64 rounded-[2px]" />
        <Skeleton className="h-80 w-full rounded-[2px]" />
        <Skeleton className="h-48 w-full rounded-[2px]" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3 border-b border-line pb-4">
        <Link
          href="/admin/products"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-surface text-fg-secondary transition-colors hover:border-line-strong hover:text-fg"
          aria-label="Quay lại"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-bronze">
            Catalog Management
          </p>
          <h1 className="font-display text-2xl font-medium text-fg sm:text-3xl">
            {productId ? "Sửa sản phẩm" : "Thêm sản phẩm"}
          </h1>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-[2px] border border-error/35 bg-error-light p-3.5 text-sm text-error"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-4 rounded-[2px] border border-line bg-surface p-6">
          <h2 className="font-display text-xl font-medium text-fg">Thông tin cơ bản</h2>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
              Tên sản phẩm *
            </label>
            <input
              {...register("name")}
              className="input"
              placeholder="VD: Áo Polo Classic"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-error">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-fg-secondary">Mô tả *</label>
            <textarea
              {...register("description")}
              rows={4}
              className="input resize-y"
              placeholder="Mô tả chi tiết sản phẩm..."
            />
            {errors.description && (
              <p className="mt-1 text-xs text-error">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
              Mô tả ngắn
            </label>
            <input
              {...register("shortDesc")}
              className="input"
              placeholder="Mô tả ngắn hiển thị ở danh sách"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Danh mục *
              </label>
              <select {...register("categoryId")} className="input">
                <option value="">-- Chọn danh mục --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="mt-1 text-xs text-error">{errors.categoryId.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Loại cổ *
              </label>
              <select {...register("collarType")} className="input">
                <option value="CO_TRON">Cổ tròn</option>
                <option value="CO_CO">Có cổ (Polo / Sơ mi)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
              Chất liệu
            </label>
            <input
              {...register("material")}
              className="input"
              placeholder="VD: Cotton Piqué 220 GSM"
            />
          </div>
        </div>

        <div className="space-y-4 rounded-[2px] border border-line bg-surface p-6">
          <h2 className="font-display text-xl font-medium text-fg">Giá bán</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Giá gốc (VNĐ) *
              </label>
              <input
                {...register("basePrice")}
                type="number"
                className="input font-mono tabular-nums"
                placeholder="299000"
              />
              {errors.basePrice && (
                <p className="mt-1 text-xs text-error">{errors.basePrice.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
                Giá sale (VNĐ)
              </label>
              <input
                {...register("salePrice")}
                type="number"
                className="input font-mono tabular-nums"
                placeholder="249000"
              />
            </div>
          </div>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-fg-secondary">
            <input
              {...register("isFeatured")}
              type="checkbox"
              className="h-4 w-4 rounded-[2px] accent-bronze"
            />
            <span>Sản phẩm nổi bật</span>
          </label>
        </div>

        <div className="rounded-[2px] border border-line bg-surface p-6">
          <ProductImageUploader
            images={images}
            onChange={setImages}
            error={errors.images?.message}
          />
        </div>

        <div className="space-y-4 rounded-[2px] border border-line bg-surface p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-medium text-fg">Biến thể</h2>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                append({ size: "M", color: "", colorHex: "#000000", stock: 0 })
              }
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Thêm biến thể</span>
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  <th className="px-2 py-2.5">Size</th>
                  <th className="px-2 py-2.5">Màu</th>
                  <th className="px-2 py-2.5">Mã màu</th>
                  <th className="px-2 py-2.5">Tồn kho</th>
                  <th className="w-12" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {fields.map((field, idx) => (
                  <tr key={field.id}>
                    <td className="px-2 py-2.5">
                      <select
                        {...register(`variants.${idx}.size`)}
                        className="input min-w-[84px] py-1.5 text-sm"
                      >
                        {["XS", "S", "M", "L", "XL", "XXL", "XXXL"].map((size) => (
                          <option key={size} value={size}>
                            {size}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-2 py-2.5">
                      <input
                        {...register(`variants.${idx}.color`)}
                        className="input min-w-[120px] py-1.5 text-sm"
                        placeholder="Đen"
                      />
                    </td>
                    <td className="px-2 py-2.5">
                      <input
                        {...register(`variants.${idx}.colorHex`)}
                        type="color"
                        className="h-10 w-12 cursor-pointer rounded-[2px] border border-line bg-elevated p-1"
                      />
                    </td>
                    <td className="px-2 py-2.5">
                      <input
                        {...register(`variants.${idx}.stock`)}
                        type="number"
                        className="input w-24 py-1.5 font-mono text-sm tabular-nums"
                      />
                    </td>
                    <td className="px-2 py-2.5">
                      {fields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => remove(idx)}
                          aria-label="Xóa biến thể"
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] text-error hover:bg-error-light"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {errors.variants && (
            <p className="text-xs text-error">
              {typeof errors.variants.message === "string"
                ? errors.variants.message
                : "Kiểm tra lại biến thể"}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" loading={submitting}>
            {submitting
              ? productId
                ? "Đang lưu..."
                : "Đang tạo..."
              : productId
              ? "Lưu sản phẩm"
              : "Tạo sản phẩm"}
          </Button>
          <Link href="/admin/products" className="btn-secondary">
            Hủy
          </Link>
        </div>
      </form>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { adminApi, categoryApi, sizeGuideApi } from "@/lib/api";
import {
  getSizeGuideData,
  type SizeGuideData,
} from "@/components/product/size-guide-table";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui";

const sizes = ["S", "M", "L", "XL", "XXL"];
const fields = [
  ["chest", "Ngực (cm)"],
  ["length", "Dài áo (cm)"],
  ["shoulder", "Vai (cm)"],
  ["weight", "Cân nặng"],
  ["height", "Chiều cao"],
] as const;

function flattenCategories(categories: any[]): any[] {
  return categories.flatMap((category) => [
    category,
    ...(category.children ? flattenCategories(category.children) : []),
  ]);
}

export default function AdminSizeGuidePage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [categoryId, setCategoryId] = useState<string>("");
  const [data, setData] = useState<SizeGuideData>(getSizeGuideData());
  const [saving, setSaving] = useState(false);
  const flatCategories = useMemo(
    () => flattenCategories(categories),
    [categories]
  );

  useEffect(() => {
    categoryApi.getAll().then((res) => setCategories(res.data.data));
  }, []);

  useEffect(() => {
    sizeGuideApi
      .get(categoryId || null)
      .then((res) => setData(getSizeGuideData(res.data.data?.data)));
  }, [categoryId]);

  const update = (size: string, field: string, value: string) => {
    setData((current) => ({
      ...current,
      [size]: {
        ...current[size],
        [field]: ["chest", "length", "shoulder"].includes(field)
          ? Number(value)
          : value,
      },
    }));
  };

  const save = async () => {
    setSaving(true);
    try {
      await adminApi.upsertSizeGuide({ categoryId: categoryId || null, data });
      toast.success("Đã lưu bảng size");
    } catch {
      toast.error("Không lưu được bảng size");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="Fit Matrix"
        title="Quản lý bảng size"
        subtitle="Cập nhật bảng thông số mặc định hoặc theo từng danh mục sản phẩm."
      />

      <div className="rounded-[2px] border border-line bg-surface p-5 md:p-6">
        <label className="mb-5 block max-w-sm text-sm font-medium text-fg-secondary">
          <span className="mb-1.5 block">Danh mục áp dụng</span>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="input"
          >
            <option value="">Mặc định (Toàn hệ thống)</option>
            {flatCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <div className="overflow-x-auto rounded-[2px] border border-line">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-line bg-elevated text-left font-mono text-[11px] uppercase tracking-[0.14em] text-bronze">
                <th className="px-4 py-3">Size</th>
                {fields.map(([, label]) => (
                  <th key={label} className="px-4 py-3">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {sizes.map((size) => (
                <tr key={size} className="hover:bg-tint">
                  <td className="px-4 py-3 font-mono font-semibold text-fg">{size}</td>
                  {fields.map(([field]) => (
                    <td key={field} className="px-3 py-2.5">
                      <input
                        value={String(data[size]?.[field] ?? "")}
                        onChange={(e) => update(size, field, e.target.value)}
                        className="input py-2 font-mono text-sm tabular-nums"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex justify-end">
          <Button type="button" onClick={save} loading={saving}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? "Đang lưu..." : "Lưu bảng size"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

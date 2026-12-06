"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Upload } from "lucide-react";
import { returnApi, uploadApi } from "@/lib/api";
import { resolveProductImage } from "@/lib/catalog-media";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui";

const reasonKeys = [
  "reasonProductDefect",
  "reasonWrongSize",
  "reasonNotAsDescribed",
  "reasonChangedMind",
  "reasonOther",
] as const;

export function ReturnForm({ order, onCreated }: { order: any; onCreated?: () => void }) {
  const t = useTranslations("returnForm");
  const [type, setType] = useState<"RETURN" | "EXCHANGE">("RETURN");
  const [reasonKey, setReasonKey] = useState<string>(reasonKeys[0]);
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [exchange, setExchange] = useState<
    Record<string, { newSize?: string; newColor?: string }>
  >({});
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    const items = order.items
      .filter((item: any) => selected[item.id])
      .map((item: any) => ({
        orderItemId: item.id,
        quantity: item.quantity,
        ...exchange[item.id],
      }));
    if (items.length === 0) {
      toast.error(t("selectAtLeastOne"));
      return;
    }

    setSubmitting(true);
    try {
      let images: string[] = [];
      if (files.length) {
        const res = await uploadApi.uploadImages(files);
        images = res.data.data?.urls ?? res.data.data ?? [];
      }
      await returnApi.create({
        orderId: order.id,
        type,
        reason: t(reasonKey as any),
        description,
        images,
        items,
      });
      toast.success(t("success"));
      onCreated?.();
    } catch (err: any) {
      toast.error(err.response?.data?.error || t("error"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card space-y-5 p-5 md:p-6">
      <div>
        <h2 className="font-display text-2xl font-medium text-fg">{t("title")}</h2>
        <p className="mt-1 text-sm text-fg-secondary">{t("subtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1.5 block font-medium text-fg-secondary">{t("type")}</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "RETURN" | "EXCHANGE")}
            className="input"
          >
            <option value="RETURN">{t("typeReturn")}</option>
            <option value="EXCHANGE">{t("typeExchange")}</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1.5 block font-medium text-fg-secondary">{t("reason")}</span>
          <select
            value={reasonKey}
            onChange={(e) => setReasonKey(e.target.value)}
            className="input"
          >
            {reasonKeys.map((key) => (
              <option key={key} value={key}>
                {t(key as any)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="space-y-3">
        {order.items.map((item: any) => {
          const isChecked = Boolean(selected[item.id]);
          const thumb = resolveProductImage(
            item.thumbnail || item.product?.thumbnail,
            item.product?.slug || item.productName
          );
          return (
            <label
              key={item.id}
              className={cn(
                "block cursor-pointer rounded-[2px] border p-3.5 text-sm transition-colors",
                isChecked
                  ? "border-bronze bg-bronze/10"
                  : "border-line bg-elevated hover:border-line-strong"
              )}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={(e) =>
                    setSelected((curr) => ({ ...curr, [item.id]: e.target.checked }))
                  }
                  className="mt-1 h-4 w-4 accent-bronze"
                />
                <img
                  src={thumb}
                  alt={item.productName}
                  className="h-14 w-11 shrink-0 rounded-[2px] border border-line object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-fg">{item.productName}</p>
                  <p className="font-mono text-xs text-fg-secondary">
                    {item.variantName} × {item.quantity}
                  </p>
                  {type === "EXCHANGE" && isChecked && (
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <input
                        placeholder={t("newSize")}
                        className="input"
                        onChange={(e) =>
                          setExchange((curr) => ({
                            ...curr,
                            [item.id]: { ...curr[item.id], newSize: e.target.value },
                          }))
                        }
                      />
                      <input
                        placeholder={t("newColor")}
                        className="input"
                        onChange={(e) =>
                          setExchange((curr) => ({
                            ...curr,
                            [item.id]: { ...curr[item.id], newColor: e.target.value },
                          }))
                        }
                      />
                    </div>
                  )}
                </div>
              </div>
            </label>
          );
        })}
      </div>

      <label className="block text-sm">
        <span className="mb-1.5 block font-medium text-fg-secondary">{t("description")}</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="input min-h-24 py-3"
        />
      </label>

      <label className="block text-sm">
        <span className="mb-1.5 block font-medium text-fg-secondary">{t("images")}</span>
        <div className="flex flex-wrap items-center gap-3 rounded-[2px] border border-dashed border-line-strong bg-elevated p-3.5">
          <Upload className="h-4 w-4 text-bronze" aria-hidden="true" />
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, 5))}
            className="text-xs text-fg-secondary file:mr-3 file:rounded-[2px] file:border file:border-line file:bg-surface file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-fg hover:file:bg-tint"
          />
        </div>
      </label>

      <Button type="button" onClick={submit} loading={submitting}>
        {submitting ? t("submitting") : t("submit")}
      </Button>
    </div>
  );
}

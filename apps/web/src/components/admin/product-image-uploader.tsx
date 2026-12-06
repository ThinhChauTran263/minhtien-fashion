"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { uploadApi } from "@/lib/api";
import { resolveProductImage } from "@/lib/catalog-media";

interface ProductImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  error?: string;
}

export function ProductImageUploader({
  images,
  onChange,
  error,
}: ProductImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    const selected = Array.from(files ?? []);
    if (!selected.length) return;

    setUploading(true);
    try {
      const res = await uploadApi.uploadImages(selected);
      const urls = res.data.data?.urls ?? [];
      onChange([...images, ...urls]);
      toast.success("Đã tải ảnh lên");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Không tải được ảnh lên");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-medium text-fg">Hình ảnh</h2>
        <p className="mt-1 text-sm text-fg-secondary">
          Chọn ảnh từ máy để tải lên. Ảnh đầu tiên sẽ được dùng làm ảnh đại diện.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(event) => handleFiles(event.target.files)}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-dashed border-bronze/50 bg-bronze/10 px-4 py-3 text-sm font-medium text-bronze transition-colors hover:bg-bronze/15 disabled:opacity-60"
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{uploading ? "Đang tải ảnh..." : "Chọn ảnh từ máy"}</span>
      </button>

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((url, index) => (
            <div
              key={`${url}-${index}`}
              className="group relative overflow-hidden rounded-[2px] border border-line bg-elevated"
            >
              <div className="aspect-[3/4]">
                <img
                  src={resolveProductImage(url)}
                  alt={`Ảnh sản phẩm ${index + 1}`}
                  className="h-full w-full object-cover"
                />
              </div>
              {index === 0 && (
                <span className="absolute left-2 top-2 rounded-[2px] bg-cta px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-cta-fg">
                  Thumbnail
                </span>
              )}
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute right-2 top-2 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-error/40 bg-canvas/90 text-error backdrop-blur-md transition-opacity hover:bg-error hover:text-on-accent md:opacity-0 md:group-hover:opacity-100"
                aria-label="Xóa ảnh"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  );
}

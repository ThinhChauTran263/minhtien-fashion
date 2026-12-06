"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { resolveProductImage } from "@/lib/catalog-media";
import { Button } from "@/components/ui";

interface BlogFormProps {
  postId?: string;
}

export function BlogForm({ postId }: BlogFormProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(Boolean(postId));
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    thumbnail: "",
    categoryId: "",
    tags: "",
    metaTitle: "",
    metaDescription: "",
    isPublished: false,
  });

  useEffect(() => {
    api
      .get("/blog/categories")
      .then(({ data }) => {
        setCategories(data.data || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!postId) return;
    api
      .get("/admin/blog/posts", { params: { limit: 100 } })
      .then(({ data }) => {
        const post = data.data.items.find((p: any) => p.id === postId);
        if (post) {
          setForm({
            title: post.title,
            excerpt: post.excerpt,
            content: post.content,
            thumbnail: post.thumbnail,
            categoryId: post.categoryId,
            tags: (post.tags || []).join(", "),
            metaTitle: post.metaTitle || "",
            metaDescription: post.metaDescription || "",
            isPublished: post.isPublished,
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [postId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };
      if (postId) {
        await api.patch(`/admin/blog/posts/${postId}`, payload);
      } else {
        await api.post("/admin/blog/posts", payload);
      }
      toast.success(postId ? "Đã cập nhật bài viết" : "Đã tạo bài viết");
      router.push("/admin/blog");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-sm text-fg-muted">Đang tải...</div>;
  }

  const previewThumb = form.thumbnail
    ? resolveProductImage(form.thumbnail, "lookbook-1")
    : "";

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3 border-b border-line pb-4">
        <Link
          href="/admin/blog"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-surface text-fg-secondary transition-colors hover:border-line-strong hover:text-fg"
          aria-label="Quay lại"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-bronze">
            Editorial CMS
          </p>
          <h1 className="font-display text-2xl font-medium text-fg">
            {postId ? "Sửa bài viết" : "Viết bài mới"}
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-[2px] border border-line bg-surface p-6"
      >
        <div>
          <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
            Tiêu đề *
          </label>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
            Mô tả ngắn *
          </label>
          <input
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            className="input"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
              Danh mục *
            </label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="input"
              required
            >
              <option value="">-- Chọn --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
              Tags (phân cách bởi dấu phẩy)
            </label>
            <input
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              className="input"
              placeholder="polo, phoi do"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
            Thumbnail URL *
          </label>
          <div className="flex items-center gap-3">
            <input
              value={form.thumbnail}
              onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
              className="input flex-1"
              placeholder="/media/lookbook-1.png"
              required
            />
            {previewThumb && (
              <img
                src={previewThumb}
                alt="Preview"
                className="h-11 w-16 shrink-0 rounded-[2px] border border-line object-cover"
              />
            )}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
            Nội dung (Markdown) *
          </label>
          <textarea
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            rows={14}
            className="input resize-y font-mono text-sm"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
              Meta title
            </label>
            <input
              value={form.metaTitle}
              onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-fg-secondary">
              Meta description
            </label>
            <input
              value={form.metaDescription}
              onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
              className="input"
            />
          </div>
        </div>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-fg-secondary">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            className="h-4 w-4 rounded-[2px] accent-bronze"
          />
          <span>Xuất bản bài viết</span>
        </label>

        <div className="flex flex-wrap gap-3 border-t border-line pt-4">
          <Button type="submit" loading={submitting}>
            {submitting ? "Đang lưu..." : postId ? "Cập nhật" : "Tạo bài"}
          </Button>
          <Link href="/admin/blog" className="btn-secondary">
            Huỷ
          </Link>
        </div>
      </form>
    </div>
  );
}

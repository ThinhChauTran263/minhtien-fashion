"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { StarRating } from "./star-rating";
import { reviewApi } from "@/lib/api";

interface ReviewFormProps {
  productId: string;
  onSuccess?: () => void;
}

export function ReviewForm({ productId, onSuccess }: ReviewFormProps) {
  const t = useTranslations("review");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim().length < 5) {
      toast.error(t("minLength"));
      return;
    }
    setSubmitting(true);
    try {
      await reviewApi.create({
        productId,
        rating,
        title: title.trim() || undefined,
        content: content.trim(),
      });
      toast.success(t("thankYou"));
      setTitle("");
      setContent("");
      setRating(5);
      onSuccess?.();
    } catch (err: unknown) {
      const msg =
        typeof err === "object" && err && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || t("submitError"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-[2px] border border-line bg-surface p-6"
    >
      <h3 className="font-display text-xl font-medium text-fg">{t("formTitle")}</h3>

      <div>
        <label className="mb-1 block text-sm font-medium text-fg-secondary">
          {t("ratingLabel")}
        </label>
        <StarRating value={rating} onChange={setRating} size="lg" />
      </div>

      <div>
        <label htmlFor="review-title" className="mb-1.5 block text-sm font-medium text-fg-secondary">
          {t("titleLabel")}
        </label>
        <input
          id="review-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input"
          placeholder={t("titlePlaceholder")}
          maxLength={120}
        />
      </div>

      <div>
        <label htmlFor="review-content" className="mb-1.5 block text-sm font-medium text-fg-secondary">
          {t("contentLabel")}
        </label>
        <textarea
          id="review-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          required
          minLength={5}
          maxLength={2000}
          className="input resize-none"
          placeholder={t("contentPlaceholder")}
        />
        <p className="mt-1 font-mono text-xs tabular-nums text-fg-muted">{content.length}/2000</p>
      </div>

      <button type="submit" disabled={submitting} className="btn-primary">
        {submitting ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}

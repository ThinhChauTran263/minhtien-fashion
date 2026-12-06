import { ShieldCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { StarRating } from "./star-rating";
import { localizeReview } from "@/lib/catalog-i18n";
import { formatDate } from "@/lib/customer-utils";

interface ReviewCardProps {
  review: {
    id: string;
    rating: number;
    title?: string | null;
    content: string;
    images?: string[];
    isVerified?: boolean;
    createdAt: string;
    user: {
      name: string;
      avatar?: string | null;
    };
  };
}

export function ReviewCard({ review }: ReviewCardProps) {
  const t = useTranslations("review");
  const locale = useLocale();
  const localized = localizeReview(review, locale);
  const initials = review.user.name
    .split(" ")
    .map((n) => n[0])
    .slice(-2)
    .join("")
    .toUpperCase();

  return (
    <article className="rounded-[2px] border border-line bg-surface p-5">
      <header className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-line bg-elevated font-mono text-xs font-semibold text-bronze">
          {review.user.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element -- external user avatar
            <img
              src={review.user.avatar}
              alt={review.user.name}
              className="h-full w-full rounded-[2px] object-cover"
            />
          ) : (
            initials
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-fg">{review.user.name}</span>
            {review.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-[2px] border border-success/30 bg-success-light px-2.5 py-0.5 font-mono text-[11px] text-success">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                {t("verified")}
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center gap-2.5">
            <StarRating value={review.rating} size="sm" readonly />
            <span className="font-mono text-xs tabular-nums text-fg-muted">
              {formatDate(review.createdAt, locale)}
            </span>
          </div>
        </div>
      </header>

      <div className="mt-3.5 sm:pl-13">
        {localized.title && (
          <h4 className="mb-1.5 font-display text-lg font-medium text-fg">{localized.title}</h4>
        )}
        <p className="whitespace-pre-line text-sm leading-relaxed text-fg-secondary">
          {localized.content}
        </p>
        {review.images && review.images.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {review.images.map((img, idx) => (
              // eslint-disable-next-line @next/next/no-img-element -- customer review image
              <img
                key={idx}
                src={img}
                alt={`Review ${idx + 1}`}
                className="h-20 w-20 rounded-[2px] border border-line object-cover"
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

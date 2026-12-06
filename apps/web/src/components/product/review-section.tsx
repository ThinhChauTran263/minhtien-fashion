"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { reviewApi } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import { StarRating } from "./star-rating";
import { ReviewCard } from "./review-card";
import { ReviewForm } from "./review-form";

interface Review {
  id: string;
  rating: number;
  title?: string | null;
  content: string;
  images?: string[];
  isVerified?: boolean;
  createdAt: string;
  user: {
    id: string;
    name: string;
    avatar?: string | null;
  };
}

interface Eligibility {
  canReview: boolean;
  hasReviewed: boolean;
  hasPurchased: boolean;
}

interface ReviewSectionProps {
  productId: string;
  productSlug: string;
  rating: number;
  reviewCount: number;
}

export function ReviewSection({
  productId,
  productSlug,
  rating,
  reviewCount,
}: ReviewSectionProps) {
  const t = useTranslations("review");
  const tNav = useTranslations("nav");
  const { isAuthenticated, hydrate } = useAuthStore();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [eligibility, setEligibility] = useState<Eligibility | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("mtf-user-cache")) {
        hydrate();
      }
    } catch {
      // Ignore storage access restriction
    }
  }, [hydrate]);

  const fetchReviews = useCallback(
    async (p: number) => {
      setLoading(true);
      try {
        const { data } = await reviewApi.getByProductSlug(productSlug, p, 5);
        setReviews((prev) => (p === 1 ? data.data.items : [...prev, ...data.data.items]));
        setTotalPages(data.data.totalPages);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    },
    [productSlug]
  );

  useEffect(() => {
    fetchReviews(1);
  }, [fetchReviews]);

  useEffect(() => {
    if (!isAuthenticated) {
      setEligibility({ canReview: false, hasReviewed: false, hasPurchased: false });
      return;
    }
    reviewApi
      .getEligibility(productSlug)
      .then(({ data }) => setEligibility(data.data))
      .catch(() => setEligibility(null));
  }, [productSlug, isAuthenticated]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchReviews(next);
  };

  const handleReviewSuccess = () => {
    setEligibility({ canReview: false, hasReviewed: true, hasPurchased: true });
    setPage(1);
    fetchReviews(1);
  };

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="mt-16 border-t border-line pt-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="overline-text">Atelier Feedback</p>
          <h2 id="reviews-heading" className="mt-2 font-display text-3xl font-normal text-fg">
            {t("sectionTitle")}
          </h2>
        </div>

        <div className="flex items-center gap-4 rounded-[2px] border border-line bg-surface px-5 py-3">
          <div className="font-mono text-3xl font-semibold tabular-nums text-fg">
            {rating.toFixed(1)}
          </div>
          <div>
            <StarRating value={Math.round(rating)} readonly />
            <p className="mt-1 font-mono text-xs tabular-nums text-fg-muted">
              {t("ratings", { count: reviewCount })}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8">
        {!isAuthenticated && (
          <div className="rounded-[2px] border border-line bg-surface p-5 text-center">
            <p className="text-sm text-fg-secondary">
              <Link
                href={`/login?next=${encodeURIComponent(`/products/${productSlug}`)}`}
                className="font-medium text-bronze underline-offset-4 hover:underline"
              >
                {tNav("login")}
              </Link>{" "}
              {t("loginToReview")}
            </p>
          </div>
        )}

        {isAuthenticated && eligibility && (
          <>
            {eligibility.canReview && (
              <ReviewForm productId={productId} onSuccess={handleReviewSuccess} />
            )}
            {eligibility.hasReviewed && (
              <div className="rounded-[2px] border border-success/30 bg-success-light p-5 text-sm text-success">
                {t("alreadyReviewed")}
              </div>
            )}
            {!eligibility.canReview && !eligibility.hasReviewed && (
              <div className="rounded-[2px] border border-bronze/40 bg-bronze/10 p-5 text-sm text-fg">
                {t("needPurchase")}
              </div>
            )}
          </>
        )}
      </div>

      <div className="mt-8 space-y-4">
        {loading && reviews.length === 0 ? (
          <div className="py-8 text-center text-sm text-fg-muted">{t("loading")}</div>
        ) : reviews.length === 0 ? (
          <div className="rounded-[2px] border border-line bg-surface py-10 text-center text-sm text-fg-muted">
            {t("noReviews")}
          </div>
        ) : (
          reviews.map((review) => <ReviewCard key={review.id} review={review} />)
        )}
      </div>

      {page < totalPages && (
        <div className="mt-6 text-center">
          <button onClick={loadMore} disabled={loading} className="btn-secondary">
            {loading ? t("loading2") : t("loadMore")}
          </button>
        </div>
      )}
    </section>
  );
}

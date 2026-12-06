"use client";

import { useEffect, useState } from "react";
import { Gift, TrendingUp, TrendingDown, Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { loyaltyApi } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import { formatDate } from "@/lib/customer-utils";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui";
import { TiltCard } from "@/components/motion/tilt-card";

interface PointHistory {
  id: string;
  points: number;
  type: string;
  description: string;
  createdAt: string;
}

export default function LoyaltyPointsPage() {
  const t = useTranslations("loyalty");
  const tAccount = useTranslations("account");
  const [balance, setBalance] = useState(0);
  const [discountValue, setDiscountValue] = useState(0);
  const [history, setHistory] = useState<PointHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([loyaltyApi.getBalance(), loyaltyApi.getHistory(1, 50)])
      .then(([balRes, histRes]) => {
        setBalance(balRes.data.data.points);
        setDiscountValue(balRes.data.data.discountValue);
        setHistory(histRes.data.data.items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const typeLabel = (type: string) => {
    if (type === "EARN_ORDER") return t("typeEarn");
    if (type === "REDEEM") return t("typeRedeem");
    if (type === "BONUS") return t("typeBonus");
    if (type === "EXPIRED") return t("typeExpired");
    return type;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        compact
        overline={tAccount("pointsOverline")}
        title={t("title")}
      />

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full rounded-[2px]" />
          <Skeleton className="h-20 w-full rounded-[2px]" />
          <Skeleton className="h-48 w-full rounded-[2px]" />
        </div>
      ) : (
        <>
          <TiltCard maxTilt={5}>
            <div className="relative overflow-hidden rounded-[2px] border border-bronze/40 bg-gradient-to-br from-elevated via-surface to-subtle p-6 md:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 border border-bronze/20"
              />
              <div className="relative flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-bronze">
                <Gift className="h-4 w-4" aria-hidden="true" />
                <span>{t("balance")}</span>
              </div>
              <p className="relative mt-3 font-mono text-4xl font-semibold tabular-nums text-fg md:text-5xl">
                {balance.toLocaleString()}
              </p>
              <p className="relative mt-2 text-sm text-fg-secondary">
                {t("discountValue", { amount: formatPrice(discountValue) })}
              </p>
            </div>
          </TiltCard>

          <div className="flex items-start gap-3 rounded-[2px] border border-line bg-elevated p-4 text-sm text-fg-secondary">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
            <p className="leading-relaxed">{t("rules")}</p>
          </div>

          <div>
            <h2 className="mb-3 font-display text-2xl font-medium text-fg">
              {t("history")}
            </h2>
            {history.length === 0 ? (
              <EmptyState
                icon={<Gift className="h-6 w-6" aria-hidden="true" />}
                title={t("noHistory")}
              />
            ) : (
              <div className="divide-y divide-line rounded-[2px] border border-line bg-surface">
                {history.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-4 p-4 md:p-5">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border",
                          item.points >= 0
                            ? "border-success/30 bg-success-light text-success"
                            : "border-error/30 bg-error-light text-error"
                        )}
                      >
                        {item.points >= 0 ? (
                          <TrendingUp className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <TrendingDown className="h-4 w-4" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-fg">{typeLabel(item.type)}</p>
                        <p className="truncate text-xs text-fg-muted">
                          {item.description} ·{" "}
                          <span className="font-mono tabular-nums">
                            {formatDate(item.createdAt)}
                          </span>
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 font-mono text-base font-semibold tabular-nums",
                        item.points >= 0 ? "text-success" : "text-error"
                      )}
                    >
                      {item.points >= 0 ? "+" : ""}
                      {item.points.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

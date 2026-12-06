"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { returnApi } from "@/lib/api";
import { formatDate } from "@/lib/customer-utils";
import { cn } from "@/lib/utils";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui";

const STATUS_KEYS = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "RECEIVED",
  "REFUNDED",
  "COMPLETED",
] as const;
type StatusKey = (typeof STATUS_KEYS)[number];

const STATUS_TR_KEY: Record<StatusKey, string> = {
  PENDING: "statusPending",
  APPROVED: "statusApproved",
  REJECTED: "statusRejected",
  RECEIVED: "statusReceived",
  REFUNDED: "statusRefunded",
  COMPLETED: "statusCompleted",
};

function returnStatusBadge(status: string): string {
  switch (status) {
    case "APPROVED":
    case "RECEIVED":
      return "border-bronze/40 bg-bronze/10 text-bronze";
    case "REFUNDED":
    case "COMPLETED":
      return "border-success/40 bg-success-light text-success";
    case "REJECTED":
      return "border-error/40 bg-error-light text-error";
    default:
      return "border-warning/40 bg-warning-light text-warning";
  }
}

export default function MyReturnsPage() {
  const t = useTranslations("returns");
  const tAccount = useTranslations("account");
  const locale = useLocale();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    returnApi
      .getMine()
      .then((res) => setItems(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const getStatusLabel = (status: string) => {
    const key = STATUS_TR_KEY[status as StatusKey];
    return key ? t(key as any) : status;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        compact
        overline={tAccount("returnsOverline")}
        title={t("pageTitle")}
        description={t("pageSubtitle")}
      />

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-36 w-full rounded-[2px]" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<RotateCcw className="h-6 w-6" aria-hidden="true" />}
          title={t("empty")}
          action={
            <Link href="/account/orders" className="btn-primary">
              {t("viewOrders")}
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const stepKeys: StatusKey[] = [
              "PENDING",
              "APPROVED",
              "RECEIVED",
              item.type === "RETURN" ? "REFUNDED" : "COMPLETED",
            ];
            const currentIdx = STATUS_KEYS.indexOf(item.status as StatusKey);
            const isRejected = item.status === "REJECTED";

            return (
              <div key={item.id} className="card p-5 md:p-6">
                <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                  <div>
                    <p className="font-mono text-base font-semibold text-fg">{item.code}</p>
                    <p className="mt-1 text-sm text-fg-secondary">
                      {t("orderRef", { code: item.order?.code })} ·{" "}
                      {item.type === "RETURN" ? t("typeReturn") : t("typeExchange")}
                    </p>
                    <p className="mt-1 font-mono text-xs tabular-nums text-fg-muted">
                      {formatDate(item.createdAt, locale)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "w-fit whitespace-nowrap rounded-[2px] border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em]",
                      returnStatusBadge(item.status)
                    )}
                  >
                    {getStatusLabel(item.status)}
                  </span>
                </div>

                {!isRejected && (
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {stepKeys.map((status) => {
                      const reached = currentIdx >= STATUS_KEYS.indexOf(status);
                      return (
                        <div key={status} className="text-xs">
                          <div
                            className={cn(
                              "mb-2 h-1.5 rounded-[2px] transition-colors",
                              reached ? "bg-bronze" : "bg-line"
                            )}
                          />
                          <span className={reached ? "font-medium text-fg" : "text-fg-muted"}>
                            {getStatusLabel(status)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

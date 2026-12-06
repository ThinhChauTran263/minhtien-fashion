"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations, useLocale } from "next-intl";
import { ArrowRight, Package } from "lucide-react";
import { orderApi } from "@/lib/api";
import { resolveProductImage } from "@/lib/catalog-media";
import { formatDate, getOrderStatusLabel, toNumber } from "@/lib/customer-utils";
import { cn, formatPrice } from "@/lib/utils";
import { Reveal, StaggerGroup, RevealItem } from "@/components/motion/reveal";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui";

const filters = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPING",
  "DELIVERED",
  "CANCELLED",
];

function maisonStatusBadge(status: string): string {
  switch (status) {
    case "PENDING":
      return "border-warning/40 bg-warning-light text-warning";
    case "CONFIRMED":
    case "PROCESSING":
      return "border-line-strong bg-elevated text-fg";
    case "SHIPPING":
      return "border-bronze/40 bg-bronze/10 text-bronze";
    case "DELIVERED":
      return "border-success/40 bg-success-light text-success";
    case "CANCELLED":
    case "RETURNED":
      return "border-error/40 bg-error-light text-error";
    default:
      return "border-line bg-elevated text-fg-secondary";
  }
}

export default function AccountOrdersPage() {
  const t = useTranslations("account");
  const locale = useLocale() as "vi" | "en";
  const [status, setStatus] = useState("ALL");

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["account", "orders"],
    queryFn: () => orderApi.getAll().then(({ data }) => data.data ?? []),
    staleTime: 60_000,
  });

  const visibleOrders = useMemo(
    () => (status === "ALL" ? orders : orders.filter((order: any) => order.status === status)),
    [orders, status]
  );

  return (
    <div>
      <PageHeader
        compact
        overline={t("ordersOverline")}
        title={t("ordersHistory")}
        action={
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="input w-full md:w-56"
            aria-label={t("filterAll")}
          >
            {filters.map((item) => (
              <option key={item} value={item}>
                {item === "ALL" ? t("filterAll") : getOrderStatusLabel(item, locale)}
              </option>
            ))}
          </select>
        }
      />

      <div className="mt-6 space-y-4">
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 w-full rounded-[2px]" />
            ))}
          </div>
        )}

        {!isLoading && visibleOrders.length === 0 && (
          <Reveal direction="up">
            <EmptyState
              icon={<Package className="h-6 w-6" aria-hidden="true" />}
              title={t("ordersEmpty")}
              action={
                <Link href="/san-pham" className="btn-primary">
                  {t("browseCatalog")}
                </Link>
              }
            />
          </Reveal>
        )}

        <StaggerGroup className="space-y-3">
          {visibleOrders.map((order: any) => {
            const firstItem = order.items?.[0];
            const thumb = resolveProductImage(
              firstItem?.thumbnail || firstItem?.product?.thumbnail,
              firstItem?.product?.slug || firstItem?.productName
            );

            return (
              <RevealItem key={order.id}>
                <div className="card card-hover p-5 md:p-6">
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <div className="flex min-w-0 items-center gap-4">
                      <img
                        src={thumb}
                        alt={firstItem?.productName || order.code}
                        className="h-16 w-12 shrink-0 rounded-[2px] border border-line object-cover"
                      />
                      <div className="min-w-0">
                        <p className="font-mono text-base font-semibold text-fg">
                          {order.code}
                        </p>
                        <p className="mt-1 text-sm text-fg-secondary">
                          <span className="font-mono tabular-nums">
                            {formatDate(order.createdAt, locale)}
                          </span>{" "}
                          · {t("itemsCount", { count: order.items?.length ?? 0 })}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={cn(
                          "whitespace-nowrap rounded-[2px] border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em]",
                          maisonStatusBadge(order.status)
                        )}
                      >
                        {getOrderStatusLabel(order.status, locale)}
                      </span>
                      <span className="font-mono text-base font-semibold tabular-nums text-fg">
                        {formatPrice(toNumber(order.total))}
                      </span>
                      <Link
                        href={`/don-hang/${order.code}`}
                        className="btn-secondary px-4 py-2 text-xs"
                      >
                        <span>{t("viewDetails")}</span>
                        <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </RevealItem>
            );
          })}
        </StaggerGroup>
      </div>
    </div>
  );
}

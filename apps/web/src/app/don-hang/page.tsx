"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, PackageSearch } from "lucide-react";
import { orderApi } from "@/lib/api";
import { formatDate, getOrderStatusLabel, toNumber } from "@/lib/customer-utils";
import { cn, formatPrice } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";
import { PageHeader } from "@/components/ui/page-header";

function maisonStatusBadge(status: string) {
  switch (status) {
    case "PENDING":
      return "border-warning/35 bg-warning-light text-warning";
    case "CONFIRMED":
    case "PROCESSING":
      return "border-line-strong bg-elevated text-fg-secondary";
    case "SHIPPING":
      return "border-bronze/40 bg-bronze/10 text-bronze";
    case "DELIVERED":
      return "border-success/35 bg-success-light text-success";
    case "CANCELLED":
    case "RETURNED":
      return "border-error/35 bg-error-light text-error";
    default:
      return "border-line bg-elevated text-fg-secondary";
  }
}

export default function TrackOrderPage() {
  const t = useTranslations("orderTrack");
  const locale = useLocale() as "vi" | "en";
  const isEn = locale === "en";

  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setOrder(null);
    try {
      const { data } = await orderApi.track(code.trim());
      const tracked = data.data;
      if (phone.trim() && tracked.shippingPhone && tracked.shippingPhone !== phone.trim()) {
        toast.error(t("phoneMismatch"));
        return;
      }
      setOrder(tracked);
    } catch {
      toast.error(t("notFound"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page py-10 md:py-14">
      <div className="mx-auto max-w-2xl">
        <PageHeader
          overline={isEn ? "ORDER CONCIERGE" : "TRA CỨU HÀNH TRÌNH ĐƠN"}
          title={t("title")}
          description={
            isEn
              ? "Enter your Minh Tiến order code to track real-time fulfillment and shipping status."
              : "Nhập mã đơn hàng Minh Tiến để theo dõi trạng thái xử lý và giao vận."
          }
        />

        <Reveal direction="up" delay={0.06}>
          <form
            onSubmit={handleSubmit}
            className="mt-8 rounded-[2px] border border-line bg-surface p-6 md:p-7"
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-fg-secondary">
                  {t("codePlaceholder")}
                </span>
                <input
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  required
                  placeholder="MTF-XXXXXX"
                  className="input font-mono uppercase placeholder:normal-case"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-fg-secondary">
                  {t("phonePlaceholder")}
                </span>
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="0901234567"
                  inputMode="tel"
                  className="input font-mono"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-5 w-full gap-2"
            >
              <PackageSearch className="h-4 w-4" aria-hidden="true" />
              {loading ? t("submitting") : t("submit")}
            </button>
          </form>
        </Reveal>

        {order && (
          <Reveal direction="up" delay={0.05}>
            <div className="mt-6 rounded-[2px] border border-line bg-surface p-6 md:p-7">
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xl font-semibold text-fg">
                    {order.code}
                  </p>
                  <p className="mt-1 font-mono text-xs text-fg-muted">
                    {formatDate(order.createdAt, locale)}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-[2px] border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em]",
                    maisonStatusBadge(order.status)
                  )}
                >
                  {getOrderStatusLabel(order.status, locale)}
                </span>
              </div>

              <dl className="space-y-2.5 border-t border-line pt-5 text-sm">
                {order.shippingName && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-fg-secondary">
                      {isEn ? "Recipient" : "Người nhận"}
                    </dt>
                    <dd className="text-right font-medium text-fg">
                      {order.shippingName}
                      {order.shippingPhone ? ` · ${order.shippingPhone}` : ""}
                    </dd>
                  </div>
                )}

                {order.paymentStatus && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-fg-secondary">
                      {isEn ? "Payment status" : "Thanh toán"}
                    </dt>
                    <dd className="font-mono text-xs font-semibold uppercase text-bronze">
                      {order.paymentStatus}
                    </dd>
                  </div>
                )}

                {order.total !== undefined && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-fg-secondary">
                      {isEn ? "Total" : "Tổng tiền"}
                    </dt>
                    <dd className="font-mono text-lg font-semibold tabular-nums text-fg">
                      {formatPrice(toNumber(order.total))}
                    </dd>
                  </div>
                )}
              </dl>

              <Link
                href={`/don-hang/${order.code}`}
                className="btn-outline mt-6 w-full gap-2"
              >
                {t("viewDetails")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        )}
      </div>
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, Check, RotateCcw, Truck, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { formatDate, getOrderStatusLabel, toNumber } from "@/lib/customer-utils";
import { cn, formatPrice } from "@/lib/utils";
import { resolveProductImage } from "@/lib/catalog-media";
import { ReturnForm } from "@/components/return/return-form";
import { Reveal } from "@/components/motion/reveal";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";

const timeline = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPING", "DELIVERED"];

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

function getGuestToken(code: string): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = localStorage.getItem("mtf-guest-order-tokens");
    const map = raw ? JSON.parse(raw) : {};
    return typeof map[code] === "string" ? map[code] : undefined;
  } catch {
    return undefined;
  }
}

export default function OrderDetailPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const t = useTranslations("orderDetail");
  const locale = useLocale() as "vi" | "en";
  const isEn = locale === "en";

  const [order, setOrder] = useState<any | null>(null);
  const [trackingInfo, setTrackingInfo] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showReturnForm, setShowReturnForm] = useState(false);

  const loadOrder = () => {
    setLoading(true);
    const guestToken = getGuestToken(params.code);
    const headers = guestToken ? { "x-guest-token": guestToken } : undefined;

    api
      .get(`/orders/${params.code}`, { headers })
      .then(({ data }) => {
        setOrder(data.data);
        api
          .get(`/orders/${params.code}/tracking`, { headers })
          .then((tr) => setTrackingInfo(tr.data?.data ?? null))
          .catch(() => {});
      })
      .catch((err) => {
        const status = err.response?.status;
        if (status === 401) {
          router.replace(`/dang-nhap?next=/don-hang/${params.code}`);
          return;
        }
        if (status === 403) {
          toast.error(
            isEn
              ? "You do not have permission to view this order"
              : "Bạn không có quyền xem đơn hàng này"
          );
          router.replace("/account/orders");
          return;
        }
        toast.error(t("notFound"));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.code]);

  const cancelOrder = async () => {
    setCancelling(true);
    try {
      const guestToken = getGuestToken(params.code);
      await api.post(
        `/orders/${params.code}/cancel`,
        {},
        { headers: guestToken ? { "x-guest-token": guestToken } : undefined }
      );
      toast.success(t("cancelled"));
      loadOrder();
    } catch (err: any) {
      toast.error(err.response?.data?.error || t("cancelError"));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page space-y-6 py-12 md:py-16">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-28 w-full" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-md rounded-[2px] border border-line bg-surface p-8 text-center">
          <p className="text-sm text-fg-secondary">{t("notFound")}</p>
          <Link href="/don-hang" className="btn-primary mt-6">
            {isEn ? "Track another order" : "Tra cứu đơn khác"}
          </Link>
        </div>
      </div>
    );
  }

  const currentIndex = timeline.indexOf(order.status);
  const deliveredDate = order.deliveredAt
    ? new Date(order.deliveredAt)
    : new Date(order.updatedAt);
  const canReturn =
    order.status === "DELIVERED" &&
    (Date.now() - deliveredDate.getTime()) / 86400000 <= 7;
  const isCancelled = order.status === "CANCELLED";

  return (
    <div className="container-page py-10 md:py-14">
      <div className="mb-5">
        <Link href="/don-hang" className="luxury-link min-h-[44px] gap-2">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {isEn ? "Order tracking" : "Tra cứu đơn hàng"}
        </Link>
      </div>

      <PageHeader
        overline={isEn ? "ORDER CONCIERGE" : "CHI TIẾT ĐƠN HÀNG"}
        title={t("title", { code: order.code })}
        description={t("createdAt", { date: formatDate(order.createdAt, locale) })}
        action={
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={cn(
                "rounded-[2px] border px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em]",
                maisonStatusBadge(order.status)
              )}
            >
              {getOrderStatusLabel(order.status, locale)}
            </span>
            {order.status === "PENDING" && (
              <button
                type="button"
                disabled={cancelling}
                onClick={cancelOrder}
                className="btn border border-error/45 bg-error-light px-4 py-2 text-xs text-error hover:bg-error hover:text-on-accent"
              >
                <XCircle className="mr-1.5 h-4 w-4" aria-hidden="true" />
                {cancelling ? "..." : t("cancel")}
              </button>
            )}
            {canReturn && (
              <button
                type="button"
                onClick={() => setShowReturnForm((open) => !open)}
                className="btn-outline gap-2"
              >
                <RotateCcw className="h-4 w-4 text-bronze" aria-hidden="true" />
                {t("returnExchange")}
              </button>
            )}
          </div>
        }
      />

      {showReturnForm && (
        <Reveal direction="up" className="mt-8">
          <ReturnForm order={order} onCreated={() => setShowReturnForm(false)} />
        </Reveal>
      )}

      {/* Stepped Courier Timeline */}
      <Reveal direction="up" delay={0.06}>
        <div className="mt-8 rounded-[2px] border border-line bg-surface p-6 md:p-8">
          <div className="relative flex items-start justify-between">
            <div
              className="absolute left-0 right-0 top-[18px] h-[2px] bg-line"
              aria-hidden="true"
            >
              <div
                className={cn(
                  "h-full transition-[width] duration-500 ease-editorial",
                  isCancelled ? "bg-error" : "bg-bronze"
                )}
                style={{
                  width:
                    currentIndex >= 0
                      ? `${(currentIndex / (timeline.length - 1)) * 100}%`
                      : "0%",
                }}
              />
            </div>

            {timeline.map((status, index) => {
              const isCompleted =
                index < currentIndex ||
                (index === currentIndex && currentIndex === timeline.length - 1);
              const isCurrent =
                index === currentIndex && currentIndex < timeline.length - 1;

              return (
                <div
                  key={status}
                  className="relative flex flex-col items-center"
                  style={{ width: `${100 / timeline.length}%` }}
                >
                  <div
                    className={cn(
                      "relative z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 font-mono text-xs font-bold transition-all duration-300",
                      isCancelled
                        ? "border-error/40 bg-error-light text-error"
                        : isCompleted
                          ? "border-cta bg-cta text-cta-fg"
                          : isCurrent
                            ? "border-bronze bg-surface text-fg ring-4 ring-bronze/20"
                            : "border-line bg-elevated text-fg-muted"
                    )}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                  <p
                    className={cn(
                      "mt-2.5 text-center text-[11px] leading-tight sm:text-xs",
                      isCurrent
                        ? "font-semibold text-fg"
                        : isCompleted
                          ? "font-medium text-bronze"
                          : "text-fg-muted"
                    )}
                  >
                    {getOrderStatusLabel(status, locale)}
                  </p>
                </div>
              );
            })}
          </div>

          {trackingInfo && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-xs text-fg-secondary">
              <span className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-bronze" aria-hidden="true" />
                {order.ghnOrderCode
                  ? `GHN Tracking: ${order.ghnOrderCode}`
                  : trackingInfo.message ||
                    (isEn ? "Preparing shipment" : "Đang chuẩn bị bàn giao vận chuyển")}
              </span>
              {order.paymentStatus && (
                <span className="font-mono uppercase text-bronze">
                  {order.paymentStatus}
                </span>
              )}
            </div>
          )}
        </div>
      </Reveal>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        <div className="space-y-4 lg:col-span-2">
          {order.items.map((item: any) => (
            <Reveal key={item.id} direction="up">
              <div className="flex gap-4 rounded-[2px] border border-line bg-surface p-4 md:p-5">
                <Link
                  href={`/san-pham/${item.productSlug}`}
                  className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-[2px] border border-line bg-elevated"
                >
                  <Image
                    src={resolveProductImage(item.image, item.productSlug)}
                    alt={item.productName}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/san-pham/${item.productSlug}`}
                    className="font-display text-lg font-medium leading-snug text-fg transition-colors hover:text-bronze"
                  >
                    {item.productName}
                  </Link>
                  <p className="mt-1 font-mono text-xs text-fg-secondary">
                    {item.variantName} × {item.quantity}
                  </p>
                  <p className="mt-2 font-mono text-sm tabular-nums text-fg-muted">
                    {formatPrice(toNumber(item.price))}
                  </p>
                </div>
                <p className="shrink-0 font-mono text-base font-semibold tabular-nums text-fg">
                  {formatPrice(toNumber(item.subtotal))}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <aside className="space-y-4">
          <Reveal direction="up" delay={0.05}>
            <section className="rounded-[2px] border border-line bg-surface p-6">
              <h2 className="font-display text-lg font-medium text-fg">
                {t("shippingInfo")}
              </h2>
              <div className="mt-4 space-y-1.5 text-sm">
                <p className="font-semibold text-fg">{order.shippingName}</p>
                <p className="font-mono text-xs text-fg-secondary">{order.shippingPhone}</p>
                <p className="leading-6 text-fg-secondary">{order.shippingAddress}</p>
              </div>
            </section>
          </Reveal>

          <Reveal direction="up" delay={0.1}>
            <section className="rounded-[2px] border border-line bg-surface p-6">
              <h2 className="font-display text-lg font-medium text-fg">
                {t("payment")}
              </h2>
              <p className="mt-2 font-mono text-xs uppercase text-bronze">
                {t("paymentMethod", { method: order.paymentMethod })}
              </p>
              <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-fg-secondary">{t("subtotal")}</dt>
                  <dd className="font-mono tabular-nums text-fg">
                    {formatPrice(toNumber(order.subtotal))}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-fg-secondary">{t("shipping")}</dt>
                  <dd className="font-mono tabular-nums text-fg">
                    {formatPrice(toNumber(order.shippingFee))}
                  </dd>
                </div>
                {toNumber(order.discount) > 0 && (
                  <div className="flex justify-between text-success">
                    <dt>{t("discount")}</dt>
                    <dd className="font-mono tabular-nums">
                      −{formatPrice(toNumber(order.discount))}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-line pt-3 font-semibold">
                  <dt className="text-fg-secondary">{t("total")}</dt>
                  <dd className="font-mono text-lg tabular-nums text-fg">
                    {formatPrice(toNumber(order.total))}
                  </dd>
                </div>
              </dl>
            </section>
          </Reveal>
        </aside>
      </div>
    </div>
  );
}

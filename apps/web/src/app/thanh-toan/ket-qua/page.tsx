"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  Loader2,
  PackageSearch,
  QrCode,
  XCircle,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { api, orderApi } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";
import { CheckoutSteps } from "@/components/cart/checkout-steps";

interface OrderInfo {
  code: string;
  total?: number;
  status: string;
  paymentStatus: string;
  paymentMethod?: string;
}

interface VietQRInfo {
  qrUrl: string;
  bankId: string;
  accountNo: string;
  accountName: string;
  amount: number;
  description: string;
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

function ResultFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-bronze" aria-hidden="true" />
    </div>
  );
}

function PaymentResultContent() {
  const t = useTranslations("checkoutResult");
  const isEn = useLocale() === "en";
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const code = searchParams.get("code");
  const method = searchParams.get("method");
  const vnpResponseCode = searchParams.get("vnp_ResponseCode");

  const [order, setOrder] = useState<OrderInfo | null>(null);
  const [vietqr, setVietqr] = useState<VietQRInfo | null>(null);
  const [loading, setLoading] = useState(true);

  let finalStatus: "success" | "failed" | "pending" = "pending";
  if (status === "success") finalStatus = "success";
  else if (status === "failed") finalStatus = "failed";
  else if (vnpResponseCode === "00") finalStatus = "success";
  else if (vnpResponseCode) finalStatus = "failed";

  useEffect(() => {
    if (!code) {
      setLoading(false);
      return;
    }

    const load = async () => {
      try {
        const trackRes = await orderApi.track(code);
        let merged: OrderInfo = trackRes.data.data;

        try {
          const guestToken = getGuestToken(code);
          const detailRes = await api.get(`/orders/${code}`, {
            headers: guestToken ? { "x-guest-token": guestToken } : undefined,
          });
          if (detailRes.data?.data) {
            merged = { ...merged, ...detailRes.data.data };
          }
        } catch {
          // Public track response is sufficient when unauthenticated
        }

        setOrder(merged);

        if (
          (method === "vietqr" || merged.paymentMethod === "BANK_TRANSFER") &&
          merged.paymentStatus !== "PAID"
        ) {
          try {
            const qrRes = await api.post("/payment/vietqr/create", { orderCode: code });
            setVietqr(qrRes.data?.data ?? null);
          } catch {
            // VietQR optional when bank env is not configured
          }
        }
      } catch {
        // Order not found or unavailable
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [code, method]);

  const copyText = async (text: string, label?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(label || t("codeCopied"));
    } catch {
      // Clipboard unavailable; value remains selectable
    }
  };

  if (loading) return <ResultFallback />;

  const isSuccess = finalStatus === "success" || order?.paymentStatus === "PAID";
  const isFailed = finalStatus === "failed";

  return (
    <div className="container-page py-8 md:py-12">
      <CheckoutSteps current={3} />

      <Reveal className="mx-auto mt-10 max-w-xl overflow-hidden rounded-[2px] border border-line bg-surface p-7 text-center sm:p-10">
        <div
          className={
            isSuccess
              ? "mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-success/35 bg-success-light"
              : isFailed
                ? "mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-error/35 bg-error-light"
                : "mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-bronze/40 bg-bronze/10"
          }
        >
          {isSuccess ? (
            <CheckCircle2 className="h-9 w-9 text-success" strokeWidth={1.8} aria-hidden="true" />
          ) : isFailed ? (
            <XCircle className="h-9 w-9 text-error" strokeWidth={1.8} aria-hidden="true" />
          ) : (
            <QrCode className="h-8 w-8 text-bronze" strokeWidth={1.8} aria-hidden="true" />
          )}
        </div>

        <p className="overline-text">{t("overline")}</p>
        <h1 className="mt-2 font-display text-3xl font-medium text-fg md:text-4xl">
          {isSuccess ? t("successTitle") : isFailed ? t("failedTitle") : t("pendingTitle")}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-body-md text-fg-secondary">
          {isSuccess ? t("successText") : isFailed ? t("failedText") : t("pendingText")}
        </p>

        {order && (
          <dl className="mt-7 space-y-3 rounded-[2px] border border-line bg-elevated p-5 text-left text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-fg-secondary">{t("orderCode")}</dt>
              <dd className="flex items-center gap-2">
                <span className="font-mono font-semibold text-fg">
                  {order.code}
                </span>
                <button
                  type="button"
                  onClick={() => void copyText(order.code)}
                  aria-label={t("copyCode")}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] text-fg-muted transition-colors active:scale-95 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-tint [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                </button>
              </dd>
            </div>

            {order.total !== undefined && (
              <div className="flex justify-between border-t border-line pt-3">
                <dt className="text-fg-secondary">{t("amount")}</dt>
                <dd className="font-mono text-lg font-semibold tabular-nums text-fg">
                  {formatPrice(Number(order.total))}
                </dd>
              </div>
            )}

            <div className="flex justify-between border-t border-line pt-3">
              <dt className="text-fg-secondary">{isEn ? "Payment status" : "Thanh toán"}</dt>
              <dd className="font-mono text-xs font-semibold uppercase text-bronze">
                {order.paymentStatus}
              </dd>
            </div>

            {(method || order.paymentMethod) && (
              <div className="flex justify-between">
                <dt className="text-fg-secondary">{t("method")}</dt>
                <dd className="font-mono text-xs font-medium uppercase text-fg">
                  {method || order.paymentMethod}
                </dd>
              </div>
            )}
          </dl>
        )}

        {vietqr && (
          <div className="mt-6 rounded-[2px] border border-line-strong bg-elevated p-5 text-left">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-bronze">
              VIETQR · {isEn ? "BANK TRANSFER" : "CHUYỂN KHOẢN"}
            </p>
            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
              <div className="rounded-[2px] border border-line bg-alabaster p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={vietqr.qrUrl}
                  alt="VietQR"
                  className="h-36 w-36 object-contain"
                />
              </div>
              <div className="flex-1 space-y-2 text-xs text-fg-secondary">
                <p>
                  <span className="text-fg-muted">{isEn ? "Account name:" : "Chủ TK:"}</span>{" "}
                  <strong className="text-fg">{vietqr.accountName}</strong>
                </p>
                <p>
                  <span className="text-fg-muted">{isEn ? "Account no:" : "Số TK:"}</span>{" "}
                  <strong className="font-mono text-fg">{vietqr.accountNo}</strong>
                </p>
                <p>
                  <span className="text-fg-muted">{isEn ? "Amount:" : "Số tiền:"}</span>{" "}
                  <strong className="font-mono text-fg">
                    {formatPrice(vietqr.amount)}
                  </strong>
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-fg-muted">{isEn ? "Memo:" : "Nội dung:"}</span>
                  <code className="rounded-[2px] border border-line bg-surface px-2 py-0.5 font-mono text-fg">
                    {vietqr.description}
                  </code>
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(
                        vietqr.description,
                        isEn ? "Transfer memo copied" : "Đã sao chép nội dung CK"
                      )
                    }
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] text-bronze hover:bg-tint"
                    aria-label="Copy transfer memo"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {!order && !code && (
          <p className="mx-auto mt-6 flex max-w-sm items-center justify-center gap-2 text-sm text-fg-secondary">
            <PackageSearch className="h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
            {t("noOrderInfo")}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {code ? (
            <>
              <Link href={`/don-hang/${code}`} className="btn-primary flex-1 gap-2">
                {t("viewOrder")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/" className="btn-outline flex-1">
                {t("continueShopping")}
              </Link>
            </>
          ) : (
            <Link href="/" className="btn-primary w-full gap-2">
              {t("continueShopping")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </Reveal>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense fallback={<ResultFallback />}>
      <PaymentResultContent />
    </Suspense>
  );
}

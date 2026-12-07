"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Sparkles, X } from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { useCampaign } from "@/components/campaign-provider";

const SAVED_VOUCHER_KEY = "mtf-preferred-voucher";

export function savePreferredVoucher(code: string) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(SAVED_VOUCHER_KEY, code.trim().toUpperCase());
  } catch {
    // ignore private mode
  }
}

export function getPreferredVoucher(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return sessionStorage.getItem(SAVED_VOUCHER_KEY);
  } catch {
    return null;
  }
}

export function CampaignRibbon({
  onDismiss,
}: {
  onDismiss?: () => void;
}) {
  const campaign = useCampaign();
  const locale = useLocale();
  const isEn = locale === "en";
  const [copied, setCopied] = useState(false);

  const text = isEn
    ? campaign.ribbonTextEn || campaign.ribbonTextVi
    : campaign.ribbonTextVi || campaign.ribbonTextEn;

  if (!text) return null;

  const voucherCode = campaign.voucherCode?.trim().toUpperCase() || null;

  const handleCopyVoucher = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!voucherCode) return;
    savePreferredVoucher(voucherCode);
    try {
      await navigator.clipboard.writeText(voucherCode);
    } catch {
      // clipboard unavailable
    }
    setCopied(true);
    toast.success(
      isEn
        ? `Saved privilege code ${voucherCode}`
        : `Đã lưu mã ưu đãi ${voucherCode}`,
      {
        description: isEn
          ? "Ready to apply with 1 click at checkout."
          : "Sẵn sàng áp dụng 1 chạm tại bước thanh toán.",
      }
    );
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      data-testid="campaign-ribbon"
      className="relative border-b border-line bg-elevated/95 text-fg backdrop-blur-md"
    >
      <div className="mx-auto flex min-h-[34px] max-w-wide items-center justify-center gap-2.5 px-8 py-1 text-center">
        <Sparkles className="hidden h-3 w-3 shrink-0 text-bronze sm:block" aria-hidden="true" />
        <Link
          href={campaign.ribbonLink || "/products"}
          className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-fg-secondary transition-colors hover:text-fg sm:text-[10.5px] sm:tracking-[0.16em]"
        >
          {text}
        </Link>

        {voucherCode && (
          <button
            type="button"
            onClick={handleCopyVoucher}
            className="inline-flex shrink-0 items-center gap-1 rounded-[2px] border border-bronze/50 bg-bronze/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-bronze transition-colors hover:border-bronze hover:bg-bronze hover:text-on-accent"
            aria-label={
              isEn ? `Copy code ${voucherCode}` : `Sao chép mã ${voucherCode}`
            }
          >
            <span>{voucherCode}</span>
            {copied ? (
              <Check className="h-2.5 w-2.5" aria-hidden="true" />
            ) : (
              <Copy className="h-2.5 w-2.5" aria-hidden="true" />
            )}
          </button>
        )}

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label={isEn ? "Dismiss announcement" : "Ẩn thông báo"}
            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-fg-muted transition-colors hover:text-fg sm:right-3"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

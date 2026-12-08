"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Sparkles, X } from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { useCampaign, type CampaignThemeKey } from "@/components/campaign-provider";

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

const RIBBON_THEMES: Record<
  CampaignThemeKey,
  { bar: string; text: string; pill: string; icon: string; badgeSymbol: string }
> = {
  christmas: {
    bar: "border-b border-[#D4A649]/40 bg-gradient-to-r from-[#0B241A] via-[#133828] to-[#0B241A] text-[#FAF6EC]",
    text: "text-[#F7EFE0] hover:text-[#FFE599]",
    pill: "border-[#E8C56C]/70 bg-[#C9182B]/90 text-[#FFFDF7] hover:bg-[#E8C56C] hover:text-[#0B241A]",
    icon: "text-[#F4D78B]",
    badgeSymbol: "❄",
  },
  tet: {
    bar: "border-b border-[#E5B749]/50 bg-gradient-to-r from-[#6E0E0E] via-[#9A1715] to-[#6E0E0E] text-[#FFF8E6]",
    text: "text-[#FFF4D6] hover:text-[#FFD966]",
    pill: "border-[#F4D78B]/80 bg-[#F4D78B]/20 text-[#FFE89E] hover:bg-[#F4D78B] hover:text-[#6E0E0E]",
    icon: "text-[#FFD966]",
    badgeSymbol: "✿",
  },
  valentine: {
    bar: "border-b border-[#E8A0B8]/35 bg-gradient-to-r from-[#4A1024] via-[#6E1A36] to-[#4A1024] text-[#FFF4F7]",
    text: "text-[#FCE4EC] hover:text-[#FFFFFF]",
    pill: "border-[#F4B4C6]/70 bg-[#F4B4C6]/15 text-[#FFD6E4] hover:bg-[#F4B4C6] hover:text-[#4A1024]",
    icon: "text-[#F4B4C6]",
    badgeSymbol: "♥",
  },
  "womens-day": {
    bar: "border-b border-[#E5B8BE]/40 bg-gradient-to-r from-[#612C35] via-[#803E49] to-[#612C35] text-[#FFF6F7]",
    text: "text-[#FDECEF] hover:text-[#FFFFFF]",
    pill: "border-[#F7CCD2]/70 bg-[#F7CCD2]/15 text-[#FFE5E9] hover:bg-[#F7CCD2] hover:text-[#612C35]",
    icon: "text-[#F7CCD2]",
    badgeSymbol: "❀",
  },
  reunification: {
    bar: "border-b border-[#F5CE5E]/55 bg-gradient-to-r from-[#6B0B0F] via-[#9E161B] to-[#6B0B0F] text-[#FFF9EC]",
    text: "text-[#FFF4DC] hover:text-[#FFE17D]",
    pill: "border-[#F7D368]/85 bg-[#F7D368]/20 text-[#FFE899] hover:bg-[#F7D368] hover:text-[#6B0B0F]",
    icon: "text-[#FFE066]",
    badgeSymbol: "★",
  },
  "black-friday": {
    bar: "border-b border-[#E8C56C]/45 bg-gradient-to-r from-[#050507] via-[#141418] to-[#050507] text-[#FFFDF7]",
    text: "text-[#F2ECE0] hover:text-[#F5D88A]",
    pill: "border-[#E8C56C]/80 bg-[#E8C56C]/15 text-[#F5D88A] hover:bg-[#E8C56C] hover:text-[#08080A]",
    icon: "text-[#F0CF7A]",
    badgeSymbol: "◆",
  },
  spring: {
    bar: "border-b border-[#98B494]/40 bg-gradient-to-r from-[#243B29] via-[#345039] to-[#243B29] text-[#F5FAF4]",
    text: "text-[#EAF5E8] hover:text-white",
    pill: "border-[#F8C8D4]/70 bg-[#F8C8D4]/15 text-[#FFE6EC] hover:bg-[#F8C8D4] hover:text-[#243B29]",
    icon: "text-[#F8C8D4]",
    badgeSymbol: "❀",
  },
  summer: {
    bar: "border-b border-[#E5B77B]/40 bg-gradient-to-r from-[#17364A] via-[#214B66] to-[#17364A] text-[#FFF9F0]",
    text: "text-[#F4EFE4] hover:text-[#FFE09E]",
    pill: "border-[#F4C97A]/70 bg-[#C77242]/80 text-[#FFFDF9] hover:bg-[#F4C97A] hover:text-[#17364A]",
    icon: "text-[#FFD97D]",
    badgeSymbol: "☀",
  },
  autumn: {
    bar: "border-b border-[#D89D64]/40 bg-gradient-to-r from-[#3D2011] via-[#5C311B] to-[#3D2011] text-[#FDF5EC]",
    text: "text-[#F6E4D1] hover:text-[#FFD699]",
    pill: "border-[#F0B872]/70 bg-[#F0B872]/15 text-[#FFE0B5] hover:bg-[#F0B872] hover:text-[#3D2011]",
    icon: "text-[#F0B872]",
    badgeSymbol: "✦",
  },
  winter: {
    bar: "border-b border-[#A8C4DF]/35 bg-gradient-to-r from-[#141E2B] via-[#203044] to-[#141E2B] text-[#F2F7FC]",
    text: "text-[#DCE9F6] hover:text-white",
    pill: "border-[#C7DFF5]/65 bg-[#C7DFF5]/15 text-[#EAF3FC] hover:bg-[#C7DFF5] hover:text-[#141E2B]",
    icon: "text-[#C7DFF5]",
    badgeSymbol: "❄",
  },
  classic: {
    bar: "border-b border-line bg-elevated/95 text-fg",
    text: "text-fg-secondary hover:text-fg",
    pill: "border-bronze/50 bg-bronze/10 text-bronze hover:border-bronze hover:bg-bronze hover:text-on-accent",
    icon: "text-bronze",
    badgeSymbol: "✦",
  },
};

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
  const style = RIBBON_THEMES[campaign.themeKey] || RIBBON_THEMES.classic;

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
      data-surface-reset=""
      className={`relative backdrop-blur-md transition-colors duration-300 ${style.bar}`}
    >
      <div className="mx-auto flex min-h-[36px] max-w-wide items-center justify-center gap-2.5 px-8 py-1 text-center">
        <span className={`hidden text-xs sm:inline ${style.icon}`} aria-hidden="true">
          {style.badgeSymbol}
        </span>
        <Sparkles className={`hidden h-3 w-3 shrink-0 sm:block ${style.icon}`} aria-hidden="true" />
        <Link
          href={campaign.ribbonLink || "/products"}
          className={`truncate font-mono text-[10px] font-medium uppercase tracking-[0.14em] transition-colors sm:text-[10.5px] sm:tracking-[0.16em] ${style.text}`}
        >
          {text}
        </Link>

        {voucherCode && (
          <button
            type="button"
            onClick={handleCopyVoucher}
            className={`inline-flex shrink-0 items-center gap-1 rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors ${style.pill}`}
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
            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center opacity-70 transition-opacity hover:opacity-100 sm:right-3"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

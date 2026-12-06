"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Gift,
  KeyRound,
  Search,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";
import { giftCardApi } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import { formatDate } from "@/lib/customer-utils";
import { useAuthStore } from "@/stores/auth-store";
import { useTheme } from "@/components/theme-provider";
import { TiltCard } from "@/components/motion/tilt-card";
import { Reveal } from "@/components/motion/reveal";
import { PageHeader } from "@/components/ui/page-header";
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "@/components/ui/tabs";

const DEFAULT_AMOUNTS = [100_000, 200_000, 500_000, 1_000_000];

export default function GiftCardPage() {
  const t = useTranslations("giftCard");
  const isEn = useLocale() === "en";
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { theme } = useTheme();

  const [amounts, setAmounts] = useState<number[]>(DEFAULT_AMOUNTS);
  const [selectedAmount, setSelectedAmount] = useState<number>(500_000);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [message, setMessage] = useState("");
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseNotice, setPurchaseNotice] = useState<{
    type: "success" | "concierge";
    text: string;
  } | null>(null);

  const [checkCode, setCheckCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [checkedCard, setCheckedCard] = useState<any | null>(null);
  const [checkAuthRequired, setCheckAuthRequired] = useState(false);

  const [redeemCode, setRedeemCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [redeemedCard, setRedeemedCard] = useState<any | null>(null);

  useEffect(() => {
    giftCardApi
      .getAmounts()
      .then((res) => {
        const list = res.data?.data;
        if (Array.isArray(list) && list.length > 0) {
          setAmounts(list);
          if (!list.includes(selectedAmount)) setSelectedAmount(list[0]);
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    setPurchasing(true);
    setPurchaseNotice(null);
    try {
      await giftCardApi.purchase({
        amount: selectedAmount,
        recipientEmail: recipientEmail.trim(),
        recipientName: recipientName.trim() || undefined,
        message: message.trim() || undefined,
      });
      setPurchaseNotice({
        type: "success",
        text: t("successText"),
      });
      toast.success(t("successTitle"));
    } catch (err: any) {
      const status = err.response?.status;
      const errMsg = err.response?.data?.error;
      if (status === 410) {
        setPurchaseNotice({
          type: "concierge",
          text:
            errMsg ||
            (isEn
              ? "Private Maison gift cards are currently issued directly via our concierge or member care desk."
              : "Thẻ quà tặng hiện được phát hành trực tiếp qua bộ phận Maison Concierge hoặc cửa hàng."),
        });
      } else {
        toast.error(errMsg || (isEn ? "Could not issue gift card" : "Không thể tạo thẻ quà tặng"));
      }
    } finally {
      setPurchasing(false);
    }
  };

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkCode.trim()) return;
    setChecking(true);
    setCheckedCard(null);
    setCheckAuthRequired(false);
    try {
      const res = await giftCardApi.check(checkCode.trim().toUpperCase());
      setCheckedCard(res.data?.data ?? null);
    } catch (err: any) {
      if (err.response?.status === 401) {
        setCheckAuthRequired(true);
      } else {
        toast.error(err.response?.data?.error || t("redeemFailed"));
      }
    } finally {
      setChecking(false);
    }
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!redeemCode.trim()) return;
    setRedeeming(true);
    setRedeemedCard(null);
    try {
      const res = await giftCardApi.redeem(redeemCode.trim().toUpperCase());
      setRedeemedCard(res.data?.data ?? null);
      toast.success(t("redeemSuccess"));
    } catch (err: any) {
      if (err.response?.status === 401) {
        toast.error(
          isEn ? "Please sign in to redeem your card" : "Vui lòng đăng nhập để liên kết thẻ"
        );
      } else {
        toast.error(err.response?.data?.error || t("redeemFailed"));
      }
    } finally {
      setRedeeming(false);
    }
  };

  const displayName =
    recipientName.trim() || (isEn ? "DISTINGUISHED GUEST" : "QUÝ KHÁCH MINH TIẾN");
  const displayMessage =
    message.trim() ||
    (isEn
      ? "Crafted menswear essentials — tailored for timeless confidence."
      : "Trao gửi sự tinh tế và phong thái lịch lãm từ Minh Tiến Maison.");

  const cardGradient =
    theme === "dark"
      ? "linear-gradient(140deg, rgb(28 28 32) 0%, rgb(15 15 17) 55%, rgb(26 24 21) 100%)"
      : "linear-gradient(140deg, rgb(250 249 246) 0%, rgb(239 236 229) 58%, rgb(230 225 214) 100%)";

  return (
    <div className="container-page py-10 md:py-14">
      <PageHeader
        overline="MAISON DE COUTURE · GIFT CARD"
        title={t("pageTitle")}
        description={t("pageSubtitle")}
        action={
          <Link href="/account/gift-cards" className="btn-outline">
            {t("myTitle")}
          </Link>
        }
      />

      <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1.05fr]">
        {/* Left: Live 3D Parisian Maison Engraved Couture Card */}
        <Reveal className="lg:sticky lg:top-24">
          <div className="space-y-4">
            <TiltCard maxTilt={8} glare className="rounded-[2px]">
              <div
                className="relative aspect-[1.586/1] w-full overflow-hidden rounded-[2px] border border-line-strong p-6 sm:p-8"
                style={{ background: cardGradient }}
              >
                {/* Engraved double hairline architectural border */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-[2px] border border-bronze/35"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-[2px] border border-line"
                />

                <div className="relative flex h-full flex-col justify-between p-1">
                  {/* Card Top: Maison Title + Engraved Monogram Crest */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-bronze">
                        MAISON MINH TIẾN
                      </p>
                      <p className="mt-0.5 font-display text-lg italic text-fg-secondary">
                        {isEn ? "Engraved Couture Card" : "Thẻ Đặc Quyền Maison"}
                      </p>
                    </div>

                    {/* Engraved MT Crest */}
                    <div className="flex h-11 w-11 items-center justify-center rounded-[2px] border border-bronze/45 bg-surface/60">
                      <span className="font-display text-base font-medium tracking-[0.14em] text-bronze">
                        MT
                      </span>
                    </div>
                  </div>

                  {/* Card Middle: Live Engraved Denomination */}
                  <div className="my-auto">
                    <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-fg-muted">
                      {isEn ? "DENOMINATION" : "MỆNH GIÁ THẺ"}
                    </p>
                    <p className="mt-1 font-mono text-3xl font-semibold tracking-tight tabular-nums text-fg sm:text-4xl">
                      {formatPrice(selectedAmount)}
                    </p>
                  </div>

                  {/* Card Bottom: Recipient & Personal Dedication */}
                  <div className="flex items-end justify-between gap-4 border-t border-line pt-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-fg-muted">
                        {isEn ? "PRESENTED TO" : "DÀNH TẶNG"}
                      </p>
                      <p className="truncate font-display text-lg font-medium tracking-wide text-fg">
                        {displayName}
                      </p>
                      <p className="mt-0.5 line-clamp-1 font-display text-xs italic text-fg-secondary">
                        “{displayMessage}”
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] tracking-[0.2em] text-bronze">
                      GC ·••••·••••
                    </span>
                  </div>
                </div>
              </div>
            </TiltCard>

            <div className="flex items-center justify-between rounded-[2px] border border-line bg-surface px-4 py-3 text-xs text-fg-secondary">
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-bronze" aria-hidden="true" />
                {isEn
                  ? "Move cursor across the card to inspect the engraved finish"
                  : "Di chuột qua thẻ để xem hiệu ứng khắc nổi Parisian Maison"}
              </span>
              <span className="font-mono text-[10px] tracking-[0.18em] text-bronze">
                12M VALID
              </span>
            </div>
          </div>
        </Reveal>

        {/* Right: Tabs for Purchase, Check Balance, Redeem */}
        <Reveal delay={0.08}>
          <div className="rounded-[2px] border border-line bg-surface p-6 md:p-8">
            <TabsRoot defaultValue="purchase">
              <TabsList>
                <TabsTrigger value="purchase" className="gap-2">
                  <Gift className="h-4 w-4" aria-hidden="true" />
                  {isEn ? "Design & Issue" : "Thiết kế & Mua thẻ"}
                </TabsTrigger>
                <TabsTrigger value="check" className="gap-2">
                  <Search className="h-4 w-4" aria-hidden="true" />
                  {isEn ? "Check Balance" : "Kiểm tra số dư"}
                </TabsTrigger>
                <TabsTrigger value="redeem" className="gap-2">
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  {t("redeem")}
                </TabsTrigger>
              </TabsList>

              {/* TAB 1: Purchase / Design */}
              <TabsContent value="purchase">
                <form onSubmit={handlePurchase} className="space-y-5">
                  <div>
                    <p className="mb-2.5 text-sm font-medium text-fg-secondary">
                      {t("amountLabel")}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {amounts.map((amt) => {
                        const active = selectedAmount === amt;
                        return (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setSelectedAmount(amt)}
                            className={cn(
                              "min-h-[44px] rounded-[2px] border px-3 py-2 font-mono text-xs font-semibold tabular-nums transition-colors",
                              active
                                ? "border-cta bg-cta text-cta-fg"
                                : "border-line bg-canvas text-fg-secondary hover:border-line-strong hover:text-fg"
                            )}
                          >
                            {formatPrice(amt)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block text-sm">
                      <span className="mb-1.5 block font-medium text-fg-secondary">
                        {t("recipientEmail")}
                      </span>
                      <input
                        type="email"
                        required
                        value={recipientEmail}
                        onChange={(e) => setRecipientEmail(e.target.value)}
                        placeholder="friend@example.com"
                        className="input"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="mb-1.5 block font-medium text-fg-secondary">
                        {t("recipientName")}
                      </span>
                      <input
                        type="text"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder={isEn ? "Recipient full name" : "Tên người nhận"}
                        className="input"
                      />
                    </label>
                  </div>

                  <label className="block text-sm">
                    <span className="mb-1.5 block font-medium text-fg-secondary">
                      {t("messageLabel")}
                    </span>
                    <textarea
                      rows={3}
                      maxLength={140}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={t("messagePlaceholder")}
                      className="input resize-none"
                    />
                  </label>

                  <button type="submit" disabled={purchasing} className="btn-primary w-full gap-2">
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    {purchasing
                      ? isEn
                        ? "Processing..."
                        : "Đang xử lý..."
                      : t("buy", { amount: formatPrice(selectedAmount) })}
                  </button>

                  {purchaseNotice && (
                    <div
                      className={cn(
                        "rounded-[2px] border p-4 text-sm",
                        purchaseNotice.type === "success"
                          ? "border-success/35 bg-success-light text-fg"
                          : "border-bronze/40 bg-bronze/10 text-fg-secondary"
                      )}
                    >
                      <p className="font-medium text-fg">
                        {purchaseNotice.type === "success"
                          ? t("successTitle")
                          : isEn
                            ? "Maison Concierge Issuance"
                            : "Phát hành qua Maison Concierge"}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed">{purchaseNotice.text}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Link href="/account/gift-cards" className="btn-outline px-4 text-xs">
                          {t("myTitle")}
                        </Link>
                        <Link href="/dat-may" className="btn-ghost px-4 text-xs text-bronze">
                          {isEn ? "Contact Concierge" : "Liên hệ tư vấn"}
                        </Link>
                      </div>
                    </div>
                  )}
                </form>
              </TabsContent>

              {/* TAB 2: Check Balance */}
              <TabsContent value="check">
                <form onSubmit={handleCheck} className="space-y-4">
                  <label className="block text-sm">
                    <span className="mb-1.5 block font-medium text-fg-secondary">
                      {t("redeemLabel")}
                    </span>
                    <div className="flex gap-2">
                      <input
                        required
                        value={checkCode}
                        onChange={(e) => setCheckCode(e.target.value)}
                        placeholder="GC-XXXXXX-XXXXXX-XXXXXX"
                        className="input font-mono uppercase placeholder:normal-case"
                      />
                      <button type="submit" disabled={checking} className="btn-primary shrink-0">
                        {checking ? "..." : isEn ? "Check" : "Kiểm tra"}
                      </button>
                    </div>
                  </label>

                  {checkAuthRequired && (
                    <div className="rounded-[2px] border border-bronze/35 bg-bronze/10 p-4 text-sm text-fg-secondary">
                      <p>
                        {isEn
                          ? "Sign in to verify your gift card balance securely."
                          : "Vui lòng đăng nhập để kiểm tra số dư thẻ quà tặng."}
                      </p>
                      <Link
                        href="/dang-nhap?next=/the-qua-tang"
                        className="btn-primary mt-3 inline-flex"
                      >
                        {isEn ? "Sign in" : "Đăng nhập"}
                      </Link>
                    </div>
                  )}

                  {checkedCard && (
                    <div className="space-y-2.5 rounded-[2px] border border-line bg-elevated p-5 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-semibold text-fg">
                          {checkedCard.code}
                        </span>
                        <span className="rounded-[2px] border border-bronze/40 bg-bronze/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-bronze">
                          {checkedCard.status || "ACTIVE"}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-line pt-2">
                        <span className="text-fg-secondary">
                          {isEn ? "Available Balance" : "Số dư khả dụng"}
                        </span>
                        <span className="font-mono text-lg font-semibold tabular-nums text-fg">
                          {formatPrice(Number(checkedCard.balance ?? 0))}
                        </span>
                      </div>
                      {checkedCard.expiresAt && (
                        <p className="font-mono text-xs text-fg-muted">
                          {t("expiry", { date: formatDate(checkedCard.expiresAt) })}
                        </p>
                      )}
                    </div>
                  )}
                </form>
              </TabsContent>

              {/* TAB 3: Redeem / Link to Account */}
              <TabsContent value="redeem">
                <form onSubmit={handleRedeem} className="space-y-4">
                  {!isAuthenticated && (
                    <div className="rounded-[2px] border border-line bg-elevated p-4 text-xs text-fg-secondary">
                      {isEn
                        ? "You need to be signed in to bind a gift card to your account."
                        : "Bạn cần đăng nhập để liên kết thẻ quà tặng vào tài khoản."}{" "}
                      <Link href="/dang-nhap?next=/the-qua-tang" className="text-bronze underline">
                        {isEn ? "Sign in now" : "Đăng nhập ngay"}
                      </Link>
                    </div>
                  )}

                  <label className="block text-sm">
                    <span className="mb-1.5 block font-medium text-fg-secondary">
                      {t("redeemLabel")}
                    </span>
                    <div className="flex gap-2">
                      <input
                        required
                        value={redeemCode}
                        onChange={(e) => setRedeemCode(e.target.value)}
                        placeholder="GC-XXXXXX-XXXXXX-XXXXXX"
                        className="input font-mono uppercase placeholder:normal-case"
                      />
                      <button type="submit" disabled={redeeming} className="btn-primary shrink-0">
                        {redeeming ? "..." : t("redeem")}
                      </button>
                    </div>
                  </label>

                  {redeemedCard && (
                    <div className="rounded-[2px] border border-success/35 bg-success-light p-4 text-sm">
                      <div className="flex items-center gap-2 font-semibold text-success">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        {t("redeemSuccess")}
                      </div>
                      <p className="mt-1 font-mono text-xs text-fg">
                        {redeemedCard.code} · {formatPrice(Number(redeemedCard.balance ?? 0))}
                      </p>
                      <Link
                        href="/account/gift-cards"
                        className="mt-3 inline-block text-xs font-medium text-bronze underline"
                      >
                        {t("myTitle")} →
                      </Link>
                    </div>
                  )}
                </form>
              </TabsContent>
            </TabsRoot>
          </div>
        </Reveal>
      </div>
    </div>
  );
}

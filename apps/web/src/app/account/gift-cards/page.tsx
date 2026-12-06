"use client";

import { useEffect, useState } from "react";
import { CreditCard, Gift } from "lucide-react";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";
import { giftCardApi } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import { formatDate } from "@/lib/customer-utils";
import { Button, EmptyState, PageHeader, Skeleton } from "@/components/ui";
import { TiltCard } from "@/components/motion/tilt-card";

export default function MyGiftCardsPage() {
  const t = useTranslations("giftCard");
  const tAccount = useTranslations("account");
  const locale = useLocale();
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);

  const fetchCards = () => {
    giftCardApi
      .myCards()
      .then(({ data }) => setCards(data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(fetchCards, []);

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setRedeeming(true);
    try {
      await giftCardApi.redeem(code.trim());
      toast.success(t("redeemSuccess"));
      setCode("");
      fetchCards();
    } catch (err: any) {
      toast.error(err.response?.data?.error || t("redeemFailed"));
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        compact
        overline={tAccount("giftCardsOverline")}
        title={t("myTitle")}
      />

      <form onSubmit={handleRedeem} className="card p-5 md:p-6">
        <label
          htmlFor="gift-card-code"
          className="mb-2 block text-sm font-medium text-fg-secondary"
        >
          {t("redeemLabel")}
        </label>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            id="gift-card-code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="GC-XXXX-XXXX-XXXX"
            className="input flex-1 font-mono"
          />
          <Button type="submit" loading={redeeming}>
            {t("redeem")}
          </Button>
        </div>
      </form>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-44 w-full rounded-[2px]" />
          ))}
        </div>
      ) : cards.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-6 w-6" aria-hidden="true" />}
          title={t("noCards")}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {cards.map((c) => (
            <TiltCard key={c.id} maxTilt={6}>
              <div
                className={cn(
                  "relative overflow-hidden rounded-[2px] border p-6",
                  c.isActive
                    ? "border-bronze/45 bg-gradient-to-br from-elevated via-surface to-subtle"
                    : "border-line bg-elevated opacity-65"
                )}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 border border-bronze/20"
                />
                <div className="relative flex items-center justify-between">
                  <Gift
                    className={cn(
                      "h-6 w-6",
                      c.isActive ? "text-bronze" : "text-fg-muted"
                    )}
                    aria-hidden="true"
                  />
                  <span
                    className={cn(
                      "rounded-[2px] border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em]",
                      c.isActive
                        ? "border-bronze/40 bg-bronze/10 text-bronze"
                        : "border-line bg-surface text-fg-muted"
                    )}
                  >
                    {c.isActive
                      ? t("expiry", { date: formatDate(c.expiresAt, locale) })
                      : t("inactive")}
                  </span>
                </div>
                <p className="relative mt-5 font-mono text-xs tracking-wider text-fg-secondary">
                  {c.code}
                </p>
                <p className="relative mt-1 font-mono text-3xl font-semibold tabular-nums text-fg">
                  {formatPrice(c.balance)}
                </p>
              </div>
            </TiltCard>
          ))}
        </div>
      )}
    </div>
  );
}

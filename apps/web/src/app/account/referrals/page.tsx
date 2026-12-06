"use client";

import { useEffect, useState } from "react";
import { Copy, Check, Gift, Users } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { referralApi } from "@/lib/api";
import { formatDate } from "@/lib/customer-utils";
import { Button, PageHeader, Skeleton } from "@/components/ui";
import { TiltCard } from "@/components/motion/tilt-card";

export default function ReferralPage() {
  const t = useTranslations("account");
  const [code, setCode] = useState("");
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [applyCode, setApplyCode] = useState("");
  const [applying, setApplying] = useState(false);

  const siteUrl = typeof window !== "undefined" ? window.location.origin : "";
  const shareLink = `${siteUrl}?ref=${code}`;

  useEffect(() => {
    Promise.all([referralApi.myCode(), referralApi.stats()])
      .then(([codeRes, statsRes]) => {
        setCode(codeRes.data.data.code);
        setStats(statsRes.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      toast.success(t("referralCopied"));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("referralCopyFailed"));
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyCode.trim()) return;
    setApplying(true);
    try {
      await referralApi.apply(applyCode.trim());
      toast.success(t("referralApplySuccess"));
      setApplyCode("");
    } catch (err: any) {
      toast.error(err.response?.data?.error || t("referralApplyInvalid"));
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        compact
        overline={t("referralOverline")}
        title={t("menu.referral")}
      />

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-[2px]" />
          <Skeleton className="h-24 w-full rounded-[2px]" />
        </div>
      ) : (
        <>
          <TiltCard maxTilt={5}>
            <div className="relative overflow-hidden rounded-[2px] border border-bronze/40 bg-gradient-to-br from-elevated via-surface to-subtle p-6 md:p-8">
              <Gift className="mb-3 h-7 w-7 text-bronze" aria-hidden="true" />
              <h2 className="font-display text-3xl font-medium text-fg">
                {t("referralHeroTitle")}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-fg-secondary">
                {t("referralHeroDesc")}
              </p>
            </div>
          </TiltCard>

          <div className="card p-5 md:p-6">
            <label
              htmlFor="referral-share-link"
              className="mb-2 block text-sm font-medium text-fg-secondary"
            >
              {t("referralYourLink")}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="referral-share-link"
                readOnly
                value={shareLink}
                className="input flex-1 font-mono text-sm"
              />
              <Button type="button" onClick={copy}>
                {copied ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{copied ? t("referralCopiedShort") : t("referralCopy")}</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="card p-5 text-center">
              <Users className="mx-auto mb-2 h-5 w-5 text-bronze" aria-hidden="true" />
              <p className="font-mono text-3xl font-semibold tabular-nums text-fg">
                {stats?.total ?? 0}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {t("referralStatTotal")}
              </p>
            </div>
            <div className="card p-5 text-center">
              <p className="mt-7 font-mono text-3xl font-semibold tabular-nums text-success">
                {stats?.rewarded ?? 0}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {t("referralStatRewarded")}
              </p>
            </div>
            <div className="card p-5 text-center">
              <p className="mt-7 font-mono text-3xl font-semibold tabular-nums text-warning">
                {stats?.pending ?? 0}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {t("referralStatPending")}
              </p>
            </div>
          </div>

          {!stats?.referredBy && (
            <div className="card p-5 md:p-6">
              <h3 className="mb-3 font-display text-xl font-medium text-fg">
                {t("referralHaveCode")}
              </h3>
              <form onSubmit={handleApply} className="flex flex-col gap-2 sm:flex-row">
                <input
                  value={applyCode}
                  onChange={(e) => setApplyCode(e.target.value)}
                  placeholder={t("referralEnterCode")}
                  className="input flex-1 font-mono"
                />
                <Button type="submit" loading={applying}>
                  {t("referralApply")}
                </Button>
              </form>
            </div>
          )}

          {stats?.items?.length > 0 && (
            <div>
              <h3 className="mb-3 font-display text-2xl font-medium text-fg">
                {t("referralHistory")}
              </h3>
              <div className="divide-y divide-line rounded-[2px] border border-line bg-surface">
                {stats.items.map((it: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-4 p-4 text-sm"
                  >
                    <div>
                      <span className="font-medium text-fg">{it.refereeName}</span>
                      <span className="ml-2 font-mono text-xs tabular-nums text-fg-muted">
                        {formatDate(it.joinedAt)}
                      </span>
                    </div>
                    <span
                      className={
                        it.rewardGiven
                          ? "rounded-[2px] border border-success/35 bg-success-light px-2.5 py-0.5 font-mono text-[11px] text-success"
                          : "rounded-[2px] border border-warning/35 bg-warning-light px-2.5 py-0.5 font-mono text-[11px] text-warning"
                      }
                    >
                      {it.rewardGiven ? t("referralRewarded") : t("referralPending")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

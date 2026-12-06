"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { useTranslations } from "next-intl";
import { flashSaleApi } from "@/lib/api";
import { FlashSaleCountdown } from "./flash-sale-countdown";

interface ActiveFlashSale {
  id: string;
  name: string;
  endsAt: string;
  items: unknown[];
}

export function FlashSaleBanner() {
  const t = useTranslations("flashSale");
  const [flashSale, setFlashSale] = useState<ActiveFlashSale | null>(null);

  useEffect(() => {
    flashSaleApi
      .getActive()
      .then(({ data }) => {
        if (data?.data) setFlashSale(data.data);
      })
      .catch(() => {});
  }, []);

  if (!flashSale) return null;

  return (
    <Link
      href="/flash-sale"
      className="group block border-b border-line bg-elevated transition-colors hover:bg-subtle"
    >
      <div className="container-page py-3">
        <div className="flex flex-wrap items-center justify-center gap-3 text-fg">
          <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-bronze">
            <Zap className="h-4 w-4" aria-hidden="true" />
            {flashSale.name}
          </span>
          <span className="hidden text-fg-muted sm:inline">|</span>
          <span className="flex items-center gap-2 text-xs text-fg-secondary">
            <span className="hidden sm:inline">{t("endsIn")}</span>
            <FlashSaleCountdown endsAt={flashSale.endsAt} />
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-fg underline-offset-4 group-hover:underline">
            {t("buyNow")}
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}

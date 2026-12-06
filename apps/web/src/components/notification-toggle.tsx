"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import {
  isPushSupported,
  getSubscriptionStatus,
  subscribeToPush,
  unsubscribeFromPush,
} from "@/lib/push";
import { cn } from "@/lib/utils";

export function NotificationToggle() {
  const t = useTranslations("notifications");
  const [supported, setSupported] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const sup = isPushSupported();
    setSupported(sup);
    if (sup) {
      getSubscriptionStatus().then(setSubscribed);
    }
  }, []);

  if (!supported) {
    return <p className="text-sm text-fg-muted">{t("unsupported")}</p>;
  }

  const handleToggle = async () => {
    setLoading(true);
    try {
      if (subscribed) {
        await unsubscribeFromPush();
        setSubscribed(false);
        toast.success(t("disabled"));
      } else {
        const ok = await subscribeToPush();
        if (ok) {
          setSubscribed(true);
          toast.success(t("enabled"));
        } else {
          toast.error(t("permissionError"));
        }
      }
    } catch {
      toast.error(t("genericError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      className={cn(
        "inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-[background-color,border-color,color,transform,opacity] duration-150 ease-out-ui active:scale-[0.97] disabled:opacity-50",
        subscribed
          ? "bg-cta text-cta-fg font-semibold [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-90"
          : "border border-line-strong bg-transparent text-fg [@media(hover:hover)_and_(pointer:fine)]:hover:bg-tint"
      )}
    >
      {subscribed ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4 text-fg-muted" />}
      <span>{loading ? t("processing") : subscribed ? t("on") : t("turnOn")}</span>
    </button>
  );
}

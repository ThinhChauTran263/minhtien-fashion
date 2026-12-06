"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface CountdownProps {
  endsAt: string;
  onExpire?: () => void;
  className?: string;
}

function calcRemaining(endsAt: string) {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) return { h: 0, m: 0, s: 0, expired: true };
  const totalSeconds = Math.floor(diff / 1000);
  return {
    h: Math.floor(totalSeconds / 3600),
    m: Math.floor((totalSeconds % 3600) / 60),
    s: totalSeconds % 60,
    expired: false,
  };
}

const pad = (n: number) => n.toString().padStart(2, "0");

export function FlashSaleCountdown({ endsAt, onExpire, className }: CountdownProps) {
  const [time, setTime] = useState(() => calcRemaining(endsAt));

  useEffect(() => {
    const interval = setInterval(() => {
      const next = calcRemaining(endsAt);
      setTime(next);
      if (next.expired) {
        clearInterval(interval);
        onExpire?.();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [endsAt, onExpire]);

  if (time.expired) {
    return (
      <span className={cn("font-mono text-xs uppercase tracking-wider text-fg-muted", className)}>
        00:00:00
      </span>
    );
  }

  return (
    <div className={cn("inline-flex items-center gap-1.5 font-mono tabular-nums", className)}>
      <span className="rounded-[2px] border border-line bg-surface px-2.5 py-1 text-sm font-semibold text-fg">
        {pad(time.h)}
      </span>
      <span className="font-bold text-bronze">:</span>
      <span className="rounded-[2px] border border-line bg-surface px-2.5 py-1 text-sm font-semibold text-fg">
        {pad(time.m)}
      </span>
      <span className="font-bold text-bronze">:</span>
      <span className="rounded-[2px] border border-line bg-surface px-2.5 py-1 text-sm font-semibold text-fg">
        {pad(time.s)}
      </span>
    </div>
  );
}

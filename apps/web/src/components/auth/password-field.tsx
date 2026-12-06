"use client";

import { useState, forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff, Lock, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  labelTrailing?: ReactNode;
  error?: string;
  helper?: string;
}

/**
 * Accessible dual-theme password input with a >=44px visibility toggle tap target.
 */
export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  function PasswordField({ label, labelTrailing, error, helper, className, id, ...props }, ref) {
    const [visible, setVisible] = useState(false);
    const t = useTranslations("auth");
    const inputId = id ?? props.name ?? "password-field";

    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={inputId} className="block text-sm font-medium text-fg-secondary">
            {label}
          </label>
          {labelTrailing}
        </div>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
            aria-hidden="true"
          />
          <input
            ref={ref}
            id={inputId}
            type={visible ? "text" : "password"}
            className={cn(
              "min-h-[44px] w-full rounded-[2px] border bg-canvas pl-10 pr-12 py-2.5 text-body-md text-fg placeholder:text-fg-muted transition-[border-color,background-color,box-shadow] duration-150 ease-out-ui focus:outline-none focus:ring-1",
              error
                ? "border-error/80 focus:border-error focus:ring-error/30"
                : "border-line focus:border-line-strong focus:ring-bronze",
              className
            )}
            {...props}
          />
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? t("hidePassword") : t("showPassword")}
            aria-pressed={visible}
            className="absolute right-1 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-[2px] text-fg-muted transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze"
          >
            {visible ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {error && <p className="text-xs text-error">{error}</p>}
        {helper && !error && <p className="text-xs text-fg-muted">{helper}</p>}
      </div>
    );
  }
);

interface StrengthMetrics {
  score: 0 | 1 | 2 | 3 | 4;
  hasMinLen: boolean;
  hasUpperAndLower: boolean;
  hasNumberOrSymbol: boolean;
}

export function evaluatePasswordStrength(password: string): StrengthMetrics {
  if (!password) {
    return {
      score: 0,
      hasMinLen: false,
      hasUpperAndLower: false,
      hasNumberOrSymbol: false,
    };
  }
  const hasMinLen = password.length >= 6;
  const hasLongLen = password.length >= 10;
  const hasUpperAndLower = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasNumberOrSymbol = /[0-9]/.test(password) || /[^a-zA-Z0-9]/.test(password);

  let raw = 0;
  if (hasMinLen) raw += 1;
  if (hasLongLen) raw += 1;
  if (hasUpperAndLower) raw += 1;
  if (hasNumberOrSymbol) raw += 1;

  return {
    score: Math.min(4, Math.max(1, raw)) as 1 | 2 | 3 | 4,
    hasMinLen,
    hasUpperAndLower,
    hasNumberOrSymbol,
  };
}

/**
 * Live 4-segment password strength indicator in Parisian Maison telemetry styling.
 */
export function PasswordStrengthMeter({ password }: { password: string }) {
  const t = useTranslations("auth");
  if (!password) return null;

  const { score, hasMinLen, hasUpperAndLower, hasNumberOrSymbol } =
    evaluatePasswordStrength(password);

  const labelByScore: Record<number, { label: string; bar: string; text: string }> = {
    1: { label: t("strengthWeak"), bar: "bg-error", text: "text-error" },
    2: { label: t("strengthFair"), bar: "bg-warning", text: "text-warning" },
    3: { label: t("strengthGood"), bar: "bg-bronze", text: "text-bronze" },
    4: { label: t("strengthStrong"), bar: "bg-success", text: "text-success" },
  };

  const active = labelByScore[score] ?? labelByScore[1];

  const rules = [
    { met: hasMinLen, label: t("ruleMinLength") },
    { met: hasUpperAndLower, label: t("ruleMixedCase") },
    { met: hasNumberOrSymbol, label: t("ruleNumberSymbol") },
  ];

  return (
    <div className="mt-2.5 space-y-2 rounded-[2px] border border-line bg-elevated p-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono uppercase tracking-[0.14em] text-fg-muted">
          {t("strengthLabel")}
        </span>
        <span className={cn("font-mono font-medium", active.text)}>{active.label}</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <div
            key={segment}
            className={cn(
              "h-1.5 rounded-[2px] transition-colors duration-200",
              score >= segment ? active.bar : "bg-line"
            )}
          />
        ))}
      </div>
      <ul className="space-y-1 pt-0.5">
        {rules.map((rule) => (
          <li
            key={rule.label}
            className={cn(
              "flex items-center gap-1.5 text-xs transition-colors",
              rule.met ? "text-fg" : "text-fg-muted"
            )}
          >
            <Check
              className={cn("h-3.5 w-3.5 shrink-0", rule.met ? "text-success" : "text-fg-muted/40")}
              aria-hidden="true"
            />
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

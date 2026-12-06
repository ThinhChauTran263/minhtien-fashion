import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helper?: string;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, helper, icon, trailing, className, id, ...props },
  ref
) {
  const inputId = id ?? props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-fg-secondary">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-muted">
            {icon}
          </div>
        )}
        <input
          id={inputId}
          ref={ref}
          className={cn(
            "min-h-[44px] w-full rounded-input border bg-surface px-4 py-2.5 text-body-md text-fg placeholder:text-fg-muted transition-[border-color,background-color,box-shadow] duration-150 ease-out-ui focus:outline-none focus:ring-2",
            icon && "pl-10",
            trailing && "pr-10",
            error
              ? "border-error/80 focus:border-error focus:ring-error/30"
              : "border-line focus:border-line-strong focus:ring-bronze/30",
            className
          )}
          {...props}
        />
        {trailing && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-muted">
            {trailing}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-error">{error}</p>}
      {helper && !error && <p className="text-xs text-fg-muted">{helper}</p>}
    </div>
  );
});

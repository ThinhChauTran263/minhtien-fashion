"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export function ThemeToggle({ className, showLabel = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted ? theme === "dark" : false;
  const label = isDark ? "Switch to light gallery mode" : "Switch to dark nocturne mode";

  return (
    <button
      type="button"
      data-testid="theme-toggle"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={cn(
        "flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-2 rounded-full text-fg transition-[color,opacity,transform] duration-150 ease-out-ui active:scale-95 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-65",
        showLabel && "px-4 border border-line",
        className
      )}
    >
      {isDark ? (
        <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
      ) : (
        <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
      )}
      {showLabel && (
        <span className="font-mono text-xs uppercase tracking-wider">
          {isDark ? "Gallery Light" : "Carbon Dark"}
        </span>
      )}
    </button>
  );
}

"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Modal({
  open,
  onOpenChange,
  title,
  children,
  size = "md",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const sizes = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[130] animate-fadeIn bg-black/55 backdrop-blur-md" />
        <Dialog.Content
          className={cn(
            "fixed left-1/2 top-1/2 z-[131] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 focus:outline-none",
            sizes[size]
          )}
        >
          <div className="liquid-glass-card relative max-h-[88vh] overflow-y-auto p-6 text-fg shadow-elevated animate-scaleIn">
            {title && (
              <Dialog.Title className="mb-4 pr-10 font-display text-2xl font-semibold text-fg">
                {title}
              </Dialog.Title>
            )}
            {children}
            <Dialog.Close
              className="absolute right-3 top-3 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] text-fg-secondary transition-[background-color,color,transform] duration-150 ease-out-ui active:scale-95 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-tint [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

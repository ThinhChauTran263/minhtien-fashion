"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export const TabsRoot = Tabs.Root;

export function TabsList({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Tabs.List
      className={cn(
        "mb-6 flex gap-1 overflow-x-auto border-b border-line",
        className
      )}
    >
      {children}
    </Tabs.List>
  );
}

export function TabsTrigger({
  value,
  children,
  className,
}: {
  value: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Tabs.Trigger
      value={value}
      className={cn(
        "min-h-[44px] shrink-0 border-b-2 border-transparent px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-fg-secondary transition-[color,border-color] duration-150 ease-out-ui data-[state=active]:border-fg data-[state=active]:text-fg [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg",
        className
      )}
    >
      {children}
    </Tabs.Trigger>
  );
}

export const TabsContent = Tabs.Content;

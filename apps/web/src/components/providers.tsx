"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { useEffect, useState } from "react";
import { useTheme } from "@/components/theme-provider";
import { useAuthStore } from "@/stores/auth-store";

export function Providers({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  const hydrate = useAuthStore((state) => state.hydrate);
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  useEffect(() => {
    try {
      if (sessionStorage.getItem("mtf-user-cache")) {
        hydrate();
      }
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }, [hydrate]);

  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster
        position="top-right"
        theme={theme}
        gap={8}
        offset={16}
        toastOptions={{
          duration: 3200,
          unstyled: false,
          classNames: {
            toast:
              "group !rounded-[2px] !border !border-line !bg-surface/95 !backdrop-blur-xl !shadow-elevated !py-3 !px-4 !gap-2.5 !font-sans !items-center !text-fg",
            title: "!text-[13px] !font-semibold !text-fg !leading-tight",
            description: "!text-[12px] !text-fg-secondary !leading-snug !mt-0.5",
            actionButton:
              "!bg-cta !text-cta-fg hover:!opacity-90 !rounded-[2px] !px-3.5 !py-1.5 !text-[12px] !font-semibold !transition-opacity !duration-150 !cursor-pointer !ml-auto !shrink-0",
            cancelButton:
              "!bg-tint !text-fg-secondary hover:!text-fg !rounded-[2px] !px-2.5 !py-1 !text-[12px] !font-medium !transition-colors !duration-150 !cursor-pointer",
            success: "!border-success/35",
            error: "!border-error/40",
            icon: "!w-4 !h-4 !mr-0 !text-bronze",
          },
        }}
      />
    </QueryClientProvider>
  );
}

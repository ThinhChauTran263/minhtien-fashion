"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Scale, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { resolveProductImage } from "@/lib/catalog-media";
import { useCompareStore } from "@/stores/compare-store";
import { QuickViewModal } from "@/components/product/quick-view-modal";

export function CompareBar() {
  const t = useTranslations("compareBar");
  const items = useCompareStore((s) => s.items);
  const remove = useCompareStore((s) => s.remove);
  const clear = useCompareStore((s) => s.clear);

  return (
    <>
      <QuickViewModal />

      {items.length > 0 && (
        <div
          role="region"
          aria-label={t("compare", { count: items.length })}
          className="pointer-events-none fixed inset-x-0 bottom-[84px] z-[45] px-3 md:bottom-5 md:px-6"
        >
          <div className="liquid-glass pointer-events-auto mx-auto flex max-w-4xl flex-col gap-3 rounded-[2px] p-3 sm:flex-row sm:items-center sm:px-4">
            <div className="flex flex-1 items-center gap-2.5 overflow-x-auto">
              <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-line bg-elevated text-bronze sm:flex">
                <Scale className="h-4 w-4" aria-hidden="true" />
              </span>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="relative h-14 w-11 shrink-0 overflow-hidden rounded-[2px] border border-line bg-elevated"
                >
                  <Image
                    src={resolveProductImage(item.image, item.slug)}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="44px"
                  />
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-[2px] bg-cta text-cta-fg transition-colors hover:bg-error"
                    aria-label={t("removeItem")}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <button
                type="button"
                onClick={clear}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] px-3 font-mono text-[11px] font-medium uppercase tracking-wider text-fg-secondary transition-colors hover:bg-tint hover:text-error"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("clearAll")}</span>
              </button>
              <Link
                href="/compare"
                className={`btn-primary min-h-[44px] gap-1.5 px-5 py-2 text-[11px] ${
                  items.length < 2 ? "pointer-events-none opacity-50" : ""
                }`}
              >
                <span>{t("compare", { count: items.length })}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

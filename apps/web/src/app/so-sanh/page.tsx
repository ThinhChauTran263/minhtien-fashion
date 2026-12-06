"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Scale, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { resolveProductImage } from "@/lib/catalog-media";
import { formatPrice } from "@/lib/utils";
import { useCompareStore } from "@/stores/compare-store";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export default function ComparePage() {
  const t = useTranslations("comparePage");
  const items = useCompareStore((s) => s.items);
  const remove = useCompareStore((s) => s.remove);
  const clear = useCompareStore((s) => s.clear);

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<Scale className="h-7 w-7" aria-hidden="true" />}
          title={t("emptyTitle")}
          description={t("emptyText")}
          action={
            <Link href="/products" className="btn-primary">
              {t("viewProducts")}
            </Link>
          }
        />
      </div>
    );
  }

  const minPrice = Math.min(...items.map((item) => item.price));

  const rows = [
    {
      label: t("rowPrice"),
      render: (item: (typeof items)[number]) => (
        <span
          className={
            item.price === minPrice
              ? "font-mono text-base font-bold tabular-nums text-bronze"
              : "font-mono text-sm tabular-nums text-fg"
          }
        >
          {formatPrice(item.price)}
        </span>
      ),
    },
    {
      label: t("rowCategory"),
      render: (item: (typeof items)[number]) => (
        <span className="font-mono text-xs uppercase tracking-wider text-fg-secondary">
          {item.category || "—"}
        </span>
      ),
    },
    {
      label: t("rowMaterial"),
      render: (item: (typeof items)[number]) => (
        <span className="text-sm text-fg-secondary">{item.material || "—"}</span>
      ),
    },
    {
      label: t("rowSizes"),
      render: (item: (typeof items)[number]) =>
        item.sizes.length ? (
          <div className="flex flex-wrap gap-1.5">
            {item.sizes.map((s) => (
              <span
                key={s}
                className="rounded-[2px] border border-line bg-elevated px-2 py-0.5 font-mono text-xs text-fg"
              >
                {s}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-fg-muted">—</span>
        ),
    },
    {
      label: t("rowColors"),
      render: (item: (typeof items)[number]) => (
        <span className="text-sm text-fg-secondary">
          {item.colors.length ? item.colors.join(", ") : "—"}
        </span>
      ),
    },
    {
      label: t("rowStock"),
      render: (item: (typeof items)[number]) => (
        <span className="font-mono text-sm tabular-nums text-fg">
          {item.stock ?? "—"}
        </span>
      ),
    },
  ];

  return (
    <div className="bg-canvas pb-32 text-fg">
      <div className="container-page pt-6 md:pt-10">
        <PageHeader
          overline="Atelier Matrix"
          title={t("title")}
          description={t("subtitle")}
          action={
            <button
              type="button"
              onClick={clear}
              className="btn-secondary min-h-[44px] gap-2 px-4"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("clearAll")}</span>
            </button>
          }
        />

        <div className="mt-8 overflow-x-auto rounded-[2px] border border-line bg-surface">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <tbody>
              <tr className="border-b border-line align-top">
                <th className="w-40 bg-elevated p-5 text-left font-mono text-xs uppercase tracking-[0.2em] text-bronze">
                  {t("rowProduct")}
                </th>
                {items.map((item) => (
                  <td key={item.id} className="min-w-[13rem] p-5">
                    <div className="relative mb-3.5 aspect-[3/4] overflow-hidden rounded-[2px] border border-line bg-elevated">
                      <Image
                        src={resolveProductImage(item.image, item.slug)}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="200px"
                      />
                      <button
                        type="button"
                        onClick={() => remove(item.id)}
                        aria-label={t("remove")}
                        className="absolute right-2 top-2 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-surface/90 text-fg backdrop-blur-md transition-colors hover:border-error hover:bg-error hover:text-on-accent"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="font-display text-xl font-medium text-fg">
                      {item.name}
                    </p>
                    <Link
                      href={`/products/${item.slug}`}
                      className="mt-2.5 inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-medium text-bronze underline-offset-4 hover:underline"
                    >
                      <span>{t("viewDetails")}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </td>
                ))}
              </tr>

              {rows.map((row) => (
                <tr key={row.label} className="border-b border-line last:border-b-0">
                  <th className="bg-elevated p-5 text-left font-mono text-xs uppercase tracking-wider text-fg-secondary">
                    {row.label}
                  </th>
                  {items.map((item) => (
                    <td key={item.id} className="p-5">
                      {row.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

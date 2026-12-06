"use client";

import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  label: string;
  render?: (item: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  emptyMessage?: string;
  toolbar?: React.ReactNode;
}

export function DataTable<T extends { id?: string }>({
  columns,
  data,
  page,
  totalPages,
  onPageChange,
  emptyMessage,
  toolbar,
}: DataTableProps<T>) {
  const t = useTranslations("admin.common");

  return (
    <div className="overflow-hidden rounded-[2px] border border-line bg-surface">
      {toolbar && (
        <div className="border-b border-line bg-elevated p-4">{toolbar}</div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line bg-elevated">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    "whitespace-nowrap px-4 py-3 text-left font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-muted",
                    col.className
                  )}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-12 text-center text-sm text-fg-muted"
                >
                  {emptyMessage ?? t("noData")}
                </td>
              </tr>
            ) : (
              data.map((item, idx) => (
                <tr
                  key={(item as any).id || idx}
                  className="transition-colors hover:bg-tint"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn("px-4 py-3 text-fg-secondary", col.className)}
                    >
                      {col.render ? col.render(item) : (item as any)[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {page && totalPages && totalPages > 1 && onPageChange ? (
        <div className="flex items-center justify-between border-t border-line bg-elevated px-4 py-3">
          <p className="font-mono text-xs tabular-nums text-fg-muted">
            {t("page", { page, totalPages })}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              aria-label="Previous page"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-surface text-fg transition-colors hover:border-line-strong disabled:cursor-not-allowed disabled:opacity-35 md:min-h-[36px] md:min-w-[36px]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              aria-label="Next page"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-surface text-fg transition-colors hover:border-line-strong disabled:cursor-not-allowed disabled:opacity-35 md:min-h-[36px] md:min-w-[36px]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

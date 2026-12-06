"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Download, Mail } from "lucide-react";
import { toast } from "sonner";
import { DataTable, type Column } from "@/components/admin/data-table";
import { AdminPageHeader, StatusPill } from "@/components/admin/admin-ui";
import { adminApi } from "@/lib/api";
import { Button, Skeleton } from "@/components/ui";

interface NewsletterSubscriber {
  id: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

export default function AdminNewsletterPage() {
  const t = useTranslations("admin.newsletter");
  const locale = useLocale();
  const [items, setItems] = useState<NewsletterSubscriber[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    setLoading(true);
    adminApi
      .getNewsletter({ page, limit: 20 })
      .then((res) => {
        setItems(res.data.data.items ?? []);
        setTotalPages(res.data.data.totalPages ?? 1);
      })
      .catch(() => toast.error(t("loadError")))
      .finally(() => setLoading(false));
  }, [page, t]);

  const columns = useMemo<Column<NewsletterSubscriber>[]>(
    () => [
      {
        key: "email",
        label: "Email",
        render: (item) => <span className="font-medium text-fg">{item.email}</span>,
      },
      {
        key: "isActive",
        label: t("status"),
        render: (item) => (
          <StatusPill tone={item.isActive ? "emerald" : "muted"}>
            {item.isActive ? t("subscribed") : t("unsubscribed")}
          </StatusPill>
        ),
      },
      {
        key: "createdAt",
        label: t("subscribedAt"),
        render: (item) => (
          <span className="font-mono text-xs tabular-nums text-fg-muted">
            {new Date(item.createdAt).toLocaleString(locale === "vi" ? "vi-VN" : "en-US")}
          </span>
        ),
      },
    ],
    [locale, t]
  );

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await adminApi.exportNewsletter();
      const url = window.URL.createObjectURL(
        new Blob([res.data], { type: "text/csv;charset=utf-8" })
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "newsletter-subscribers.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success(t("exportSuccess"));
    } catch {
      toast.error(t("exportError"));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        overline="Audience"
        title={
          <span className="inline-flex items-center gap-2.5">
            <Mail className="h-6 w-6 text-bronze" aria-hidden="true" />
            <span>{t("title")}</span>
          </span>
        }
        subtitle={t("subtitle")}
        actions={
          <Button type="button" onClick={handleExport} loading={exporting}>
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{exporting ? t("exporting") : t("exportCsv")}</span>
          </Button>
        }
      />

      {loading ? (
        <Skeleton className="h-64 w-full rounded-[2px]" />
      ) : (
        <DataTable
          columns={columns}
          data={items}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          emptyMessage={t("empty")}
        />
      )}
    </div>
  );
}

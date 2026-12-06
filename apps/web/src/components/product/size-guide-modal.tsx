"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { sizeGuideApi } from "@/lib/api";
import { Modal } from "@/components/ui/modal";
import { SizeGuideTable } from "./size-guide-table";

export function SizeGuideModal({
  open,
  onClose,
  categoryId,
}: {
  open: boolean;
  onClose: () => void;
  categoryId?: string | null;
}) {
  const t = useTranslations("sizeGuide");
  const { data } = useQuery({
    queryKey: ["size-guide", categoryId],
    queryFn: () => sizeGuideApi.get(categoryId).then((res) => res.data.data),
    enabled: open,
  });

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title={t("title")}
      size="lg"
    >
      <p className="mb-5 text-sm text-fg-secondary">{t("modalSubtitle")}</p>

      <SizeGuideTable data={data?.data} />

      <div className="mt-5 flex flex-col gap-3 text-sm text-fg-secondary sm:flex-row sm:items-center sm:justify-between">
        <p>{t("betweenSizesTip")}</p>
        <Link
          href="/size-guide"
          className="font-medium text-bronze underline-offset-4 hover:underline"
          onClick={onClose}
        >
          {t("viewDetails")}
        </Link>
      </div>
    </Modal>
  );
}

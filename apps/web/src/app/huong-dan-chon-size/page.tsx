import type { Metadata } from "next";
import { Ruler } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { serverApi } from "@/lib/server-api";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/motion/reveal";
import {
  SizeGuideInteractive,
  type SizeGuideData,
} from "./size-guide-interactive";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("sizeGuide");
  return {
    title: t("title"),
    description: t("subtitle"),
  };
}

export default async function SizeGuidePage() {
  const t = await getTranslations("sizeGuide");
  const isEn = (await getLocale()) === "en";
  const guide = await serverApi.getSizeGuide();

  const tips = [
    {
      num: "01",
      title: isEn ? "Chest Measurement" : "Đo vòng ngực",
      text: t("tipChest"),
    },
    {
      num: "02",
      title: isEn ? "Shoulder Width" : "Đo ngang vai",
      text: t("tipShoulder"),
    },
    {
      num: "03",
      title: isEn ? "Garment Length" : "Đo chiều dài áo",
      text: t("tipLength"),
    },
  ];

  return (
    <div className="container-page py-10 md:py-14">
      <PageHeader
        overline="MAISON FIT ARCHITECTURE"
        title={t("title")}
        description={t("subtitle")}
      />

      <div className="mt-10">
        <SizeGuideInteractive
          data={(guide?.data ?? guide) as SizeGuideData | null}
          isEn={isEn}
        />
      </div>

      <section className="mt-10 grid gap-5 md:grid-cols-3">
        {tips.map((tip, i) => (
          <Reveal key={tip.num} delay={i * 0.05}>
            <div className="h-full rounded-[2px] border border-line bg-surface p-6">
              <div className="flex items-center justify-between">
                <span className="editorial-num text-2xl text-bronze">
                  {tip.num}
                </span>
                <Ruler className="h-5 w-5 text-bronze" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-xl font-medium text-fg">
                {tip.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-fg-secondary">{tip.text}</p>
            </div>
          </Reveal>
        ))}
      </section>

      <p className="mt-6 rounded-[2px] border border-line bg-surface px-5 py-4 text-center text-sm text-fg-secondary">
        {t("betweenSizesTip")}
      </p>
    </div>
  );
}

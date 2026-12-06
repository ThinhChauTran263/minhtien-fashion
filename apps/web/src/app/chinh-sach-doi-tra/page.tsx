import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/motion/reveal";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("policies");
  return { title: t("returnTitle") };
}

const sections = {
  vi: [
    [
      "Thời hạn",
      "Khách hàng có thể gửi yêu cầu đổi/trả trong 7 ngày kể từ khi đơn hàng được giao thành công.",
    ],
    [
      "Điều kiện",
      "Sản phẩm còn tem mác, chưa qua giặt ủi, không có mùi lạ và còn hoá đơn/mã đơn hàng.",
    ],
    [
      "Quy trình",
      "Gửi yêu cầu từ trang chi tiết đơn hàng, chờ Minh Tien Fashion duyệt, sau đó gửi sản phẩm về kho theo hướng dẫn.",
    ],
    [
      "Không áp dụng",
      "Sản phẩm đã qua sử dụng, hư hỏng do bảo quản sai, quá thời hạn 7 ngày hoặc sản phẩm trong chương trình không đổi trả.",
    ],
  ],
  en: [
    [
      "Window",
      "You can submit a return / exchange request within 7 days of successful delivery.",
    ],
    [
      "Conditions",
      "Items must keep original tags, be unwashed, free of odor, with invoice or order code.",
    ],
    [
      "Process",
      "Submit a request from the order detail page, wait for approval, then ship items back per our instructions.",
    ],
    [
      "Exclusions",
      "Used or damaged items due to misuse, items past 7 days, or items in non-returnable promotions.",
    ],
  ],
} as const;

const introCopy = {
  vi: "Minh Tien Fashion hỗ trợ đổi size, đổi màu hoặc trả hàng hoàn tiền theo các điều kiện dưới đây.",
  en: "Minh Tien Fashion supports size swaps, color exchanges, or refunds under the following terms.",
} as const;

export default async function ReturnPolicyPage() {
  const t = await getTranslations("policies");
  const locale = (await getLocale()) === "en" ? "en" : "vi";
  const list = sections[locale] ?? sections.vi;

  return (
    <div className="container-page py-10 md:py-14">
      <div className="mx-auto max-w-4xl">
        <PageHeader
          overline="MAISON GUARANTEE · 7-DAY EXCHANGE"
          title={t("returnTitle")}
          description={introCopy[locale] ?? introCopy.vi}
          action={
            <Link href="/don-hang" className="btn-outline">
              {locale === "en" ? "Track / Return Order" : "Tra cứu & Đổi trả"}
            </Link>
          }
        />

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {list.map(([title, text], index) => (
            <Reveal key={title} delay={index * 0.04}>
              <section className="h-full rounded-[2px] border border-line bg-surface p-6">
                <p className="editorial-num text-2xl text-bronze">0{index + 1}</p>
                <h2 className="mt-3 font-display text-2xl font-medium text-fg">
                  {title}
                </h2>
                <p className="mt-2 text-sm leading-7 text-fg-secondary">{text}</p>
              </section>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}

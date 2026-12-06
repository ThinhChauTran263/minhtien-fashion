import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/motion/reveal";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("policies");
  return { title: t("shippingTitle"), description: t("shippingDesc") };
}

const content = {
  vi: [
    [
      "Đơn vị vận chuyển",
      "Chúng tôi hợp tác với Giao Hàng Nhanh (GHN) để giao hàng toàn quốc.",
    ],
    [
      "Thời gian giao hàng",
      "Nội thành: 1-2 ngày làm việc. Ngoại thành / tỉnh: 3-5 ngày làm việc.",
    ],
    [
      "Phí vận chuyển",
      "Phí cố định 30.000đ. Miễn phí cho đơn hàng từ 500.000đ.",
    ],
    [
      "Kiểm tra hàng",
      "Với đơn COD, bạn được kiểm tra hàng trước khi thanh toán cho shipper.",
    ],
  ],
  en: [
    [
      "Carriers",
      "We partner with Giao Hang Nhanh (GHN) for nationwide delivery.",
    ],
    [
      "Delivery time",
      "Inner city: 1-2 working days. Other provinces: 3-5 working days.",
    ],
    [
      "Shipping fees",
      "Flat fee 30,000đ. Free shipping for orders over 500,000đ.",
    ],
    [
      "Order inspection",
      "For COD orders, you can inspect the package before paying the shipper.",
    ],
  ],
} as const;

export default async function ShippingPolicyPage() {
  const t = await getTranslations("policies");
  const locale = (await getLocale()) === "en" ? "en" : "vi";
  const list = content[locale] ?? content.vi;

  return (
    <div className="container-page py-10 md:py-14">
      <div className="mx-auto max-w-4xl">
        <PageHeader
          overline="GHN LOGISTICS · NATIONWIDE"
          title={t("shippingTitle")}
          description={t("shippingDesc")}
        />

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {list.map(([heading, body], idx) => (
            <Reveal key={heading} delay={idx * 0.04}>
              <section className="h-full rounded-[2px] border border-line bg-surface p-6">
                <span className="editorial-num text-2xl text-bronze">
                  0{idx + 1}
                </span>
                <h2 className="mt-3 font-display text-2xl font-medium text-fg">
                  {heading}
                </h2>
                <p className="mt-2 text-sm leading-7 text-fg-secondary">{body}</p>
              </section>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}

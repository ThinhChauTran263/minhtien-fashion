import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/motion/reveal";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("policies");
  return { title: t("termsTitle"), description: t("termsDesc") };
}

const sections = {
  vi: [
    [
      "Điều kiện sử dụng",
      "Bằng việc truy cập website, bạn đồng ý tuân thủ các điều khoản này và pháp luật Việt Nam hiện hành.",
    ],
    [
      "Tài khoản người dùng",
      "Bạn chịu trách nhiệm bảo mật thông tin đăng nhập và mọi hoạt động dưới tài khoản của mình.",
    ],
    [
      "Đặt hàng & thanh toán",
      "Đơn hàng được xác nhận sau khi thanh toán thành công hoặc xác nhận COD. Bạn có thể huỷ đơn khi đơn còn ở trạng thái Chờ xác nhận.",
    ],
    [
      "Giao hàng",
      "Thời gian giao 2-4 ngày tuỳ khu vực. Phí ship 30.000đ, miễn phí đơn từ 500.000đ. Giao hàng toàn quốc.",
    ],
    [
      "Đổi trả",
      "Đổi trả trong 7 ngày với sản phẩm còn nguyên tem mác. Xem chi tiết tại trang Chính sách đổi trả.",
    ],
    [
      "Sở hữu trí tuệ",
      "Toàn bộ hình ảnh, nội dung trên website thuộc sở hữu của Minh Tien Fashion. Nghiêm cấm sao chép khi chưa được phép.",
    ],
    [
      "Giới hạn trách nhiệm",
      "Chúng tôi không chịu trách nhiệm với thiệt hại gián tiếp phát sinh từ việc sử dụng website ngoài phạm vi giao dịch mua bán.",
    ],
    [
      "Luật áp dụng & tranh chấp",
      "Các điều khoản tuân theo pháp luật Việt Nam. Tranh chấp ưu tiên giải quyết qua thương lượng, nếu không thành sẽ đưa ra toà án có thẩm quyền.",
    ],
  ],
  en: [
    [
      "Acceptance",
      "By accessing this website you agree to comply with these terms and applicable Vietnamese law.",
    ],
    [
      "User accounts",
      "You are responsible for keeping your credentials secure and for all activity under your account.",
    ],
    [
      "Orders & payment",
      "Orders are confirmed after successful payment or COD verification. You can cancel while still in Pending status.",
    ],
    [
      "Shipping",
      "Delivery in 2-4 days depending on region. Shipping fee 30,000đ, free over 500,000đ. Nationwide delivery.",
    ],
    [
      "Returns",
      "Returns accepted within 7 days with original tags. See the Return Policy page for details.",
    ],
    [
      "Intellectual property",
      "All images and content belong to Minh Tien Fashion. Reproduction without permission is prohibited.",
    ],
    [
      "Liability",
      "We are not liable for indirect damages arising from website use beyond the scope of the purchase transaction.",
    ],
    [
      "Governing law",
      "These terms follow Vietnamese law. Disputes shall be resolved by negotiation first, then by competent courts.",
    ],
  ],
} as const;

export default async function TermsPage() {
  const t = await getTranslations("policies");
  const locale = (await getLocale()) === "en" ? "en" : "vi";
  const list = sections[locale] ?? sections.vi;

  return (
    <div className="container-page py-10 md:py-14">
      <div className="mx-auto max-w-3xl">
        <PageHeader
          overline="MAISON GOVERNANCE · TERMS"
          title={t("termsTitle")}
          description={t("lastUpdated", { date: "01/06/2026" })}
        />

        <div className="mt-8 space-y-4">
          {list.map(([heading, body], idx) => (
            <Reveal key={heading} delay={idx * 0.03}>
              <section className="rounded-[2px] border border-line bg-surface p-6">
                <div className="flex items-baseline gap-3">
                  <span className="editorial-num text-xl text-bronze">
                    0{idx + 1}
                  </span>
                  <h2 className="font-display text-xl font-medium text-fg">
                    {heading}
                  </h2>
                </div>
                <p className="mt-2.5 text-sm leading-7 text-fg-secondary">{body}</p>
              </section>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}

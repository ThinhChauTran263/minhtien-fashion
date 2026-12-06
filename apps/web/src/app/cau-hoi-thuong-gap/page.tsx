import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { FaqAccordion, type FaqItem } from "./faq-accordion";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return locale === "en"
    ? {
        title: "FAQ",
        description:
          "Frequently asked questions about Minh Tien Fashion: returns, shipping, payment, sizing.",
      }
    : {
        title: "Câu hỏi thường gặp",
        description:
          "FAQ - các câu hỏi thường gặp về Minh Tien Fashion: đổi trả, vận chuyển, thanh toán, size",
      };
}

const FAQ_CONTENT: Record<"vi" | "en", FaqItem[]> = {
  vi: [
    {
      category: "Đổi trả",
      q: "Đổi trả trong bao lâu?",
      a: "Bạn có thể đổi trả sản phẩm trong vòng 7 ngày kể từ ngày nhận hàng. Sản phẩm phải còn nguyên tem mác, chưa qua giặt ủi hoặc sử dụng.",
    },
    {
      category: "Vận chuyển",
      q: "Phí vận chuyển bao nhiêu?",
      a: "Phí vận chuyển tiêu chuẩn 30.000đ (hoặc tính theo cước GHN thực tế). Đơn hàng từ 500.000đ được miễn phí vận chuyển toàn quốc.",
    },
    {
      category: "Sản phẩm & Size",
      q: "Cách chọn size đúng?",
      a: "Vui lòng tham khảo bảng size tương tác tại trang Hướng dẫn chọn size để nhập chiều cao, cân nặng và độ ôm mong muốn.",
    },
    {
      category: "Thanh toán",
      q: "Hỗ trợ thanh toán nào?",
      a: "Chúng tôi hỗ trợ COD (thanh toán khi nhận hàng), VNPay, ví MoMo và chuyển khoản VietQR tự động.",
    },
    {
      category: "Vận chuyển",
      q: "Bao lâu nhận được hàng?",
      a: "Nội thành thường 1–2 ngày, các tỉnh thành khác 2–4 ngày làm việc qua GHN. Bạn có thể tra cứu hành trình tại trang Đơn hàng.",
    },
    {
      category: "Đổi trả",
      q: "Có thể huỷ đơn không?",
      a: "Bạn có thể tự huỷ đơn khi đơn còn ở trạng thái Chờ xác nhận ngay trên trang chi tiết đơn hàng.",
    },
    {
      category: "Thành viên",
      q: "Tích điểm thưởng như thế nào?",
      a: "Mỗi 100.000đ mua hàng = 1.000 điểm. 1.000 điểm = 10.000đ giảm giá cho đơn tiếp theo. Điểm có thời hạn 12 tháng.",
    },
  ],
  en: [
    {
      category: "Returns",
      q: "How long is the return window?",
      a: "You can return or exchange products within 7 days from delivery. Items must keep original tags attached and remain unworn and unwashed.",
    },
    {
      category: "Shipping",
      q: "How much is shipping?",
      a: "Standard shipping is 30,000đ (or live GHN carrier rate). Orders from 500,000đ qualify for complimentary nationwide shipping.",
    },
    {
      category: "Sizing",
      q: "How do I pick the right size?",
      a: "Use the interactive fit calculator on our Size Guide page to enter your height, weight, and preferred drape.",
    },
    {
      category: "Payment",
      q: "Which payment methods are supported?",
      a: "We support COD (cash on delivery), VNPay, MoMo wallet, and automated VietQR bank transfer.",
    },
    {
      category: "Shipping",
      q: "How long does delivery take?",
      a: "Inner-city orders arrive within 1–2 days, other provinces 2–4 business days via GHN. Track anytime on the Track Order page.",
    },
    {
      category: "Returns",
      q: "Can I cancel an order?",
      a: "You can cancel an order directly on the Order Detail page while it remains in Pending Confirmation status.",
    },
    {
      category: "Membership",
      q: "How do reward points work?",
      a: "Every 100,000đ spent earns 1,000 points. 1,000 points = 10,000đ off future orders. Points remain valid for 12 months.",
    },
  ],
};

export default async function FAQPage() {
  const locale = (await getLocale()) === "en" ? "en" : "vi";
  const t = await getTranslations("faqPage");
  const faqs = FAQ_CONTENT[locale];
  const categories = Array.from(new Set(faqs.map((f) => f.category)));

  return (
    <div className="container-page py-10 md:py-14">
      <div className="mx-auto max-w-3xl">
        <PageHeader
          overline="MAISON CONCIERGE · FAQ"
          title={t("title")}
          description={t("subtitle")}
        />

        <div className="mt-8">
          <FaqAccordion
            items={faqs}
            categories={categories}
            allLabel={locale === "en" ? "All topics" : "Tất cả chủ đề"}
          />
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[2px] border border-line bg-surface p-6">
          <div>
            <p className="font-display text-xl font-medium text-fg">
              {locale === "en" ? "Need bespoke assistance?" : "Cần tư vấn thêm?"}
            </p>
            <p className="mt-1 text-sm text-fg-secondary">
              {locale === "en"
                ? "Explore our sizing tool or send a bespoke tailoring inquiry."
                : "Thử công cụ tính size hoặc gửi yêu cầu đặt may riêng."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/huong-dan-chon-size" className="btn-outline">
              {locale === "en" ? "Size Guide" : "Hướng dẫn size"}
            </Link>
            <Link href="/dat-may" className="btn-primary">
              {locale === "en" ? "Tailoring Studio" : "Đặt may"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

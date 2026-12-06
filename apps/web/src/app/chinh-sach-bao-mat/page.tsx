import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/motion/reveal";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("policies");
  return {
    title: t("privacyTitle"),
    description: t("privacyDesc"),
  };
}

const SECTIONS: Record<"vi" | "en", { title: string; body: React.ReactNode }[]> = {
  vi: [
    {
      title: "Mục đích thu thập thông tin",
      body: "Chúng tôi thu thập tên, email, số điện thoại và địa chỉ của bạn nhằm mục đích xử lý đơn hàng, giao hàng, liên hệ hỗ trợ và cải thiện dịch vụ.",
    },
    {
      title: "Phạm vi sử dụng",
      body: "Thông tin được dùng để xử lý đơn, gửi thông báo trạng thái đơn hàng, chương trình khuyến mãi (nếu bạn đồng ý) và phân tích để nâng cao trải nghiệm.",
    },
    {
      title: "Thời gian lưu trữ",
      body: "Dữ liệu được lưu trong vòng 3 năm kể từ giao dịch cuối, sau đó được ẩn danh hoặc xoá theo yêu cầu.",
    },
    {
      title: "Chia sẻ với bên thứ ba",
      body: "Chúng tôi chỉ chia sẻ dữ liệu cần thiết với: đơn vị vận chuyển (GHN), cổng thanh toán (VNPay, Momo) và công cụ phân tích (Google Analytics). Không bán dữ liệu cho bên thứ ba.",
    },
    {
      title: "Quyền của chủ thể dữ liệu",
      body: "Bạn có quyền truy cập, chỉnh sửa, xoá dữ liệu và rút lại sự đồng ý bất cứ lúc nào. Truy cập trang Tài khoản để xuất hoặc yêu cầu xoá dữ liệu cá nhân.",
    },
    {
      title: "Biện pháp bảo vệ",
      body: "Dữ liệu được mã hoá khi truyền (SSL/TLS), mật khẩu được hash, và truy cập được giới hạn theo vai trò.",
    },
    {
      title: "Cookie",
      body: "Chúng tôi dùng cookie để duy trì phiên đăng nhập và phân tích. Bạn có thể từ chối cookie phân tích qua banner đồng ý cookie.",
    },
    {
      title: "Liên hệ",
      body: (
        <>
          Mọi thắc mắc về dữ liệu cá nhân, vui lòng liên hệ:{" "}
          <strong className="font-mono text-bronze">privacy@minhtien.vn</strong>.
        </>
      ),
    },
  ],
  en: [
    {
      title: "Why we collect information",
      body: "We collect your name, email, phone and address to process orders, deliver products, provide support and improve our services.",
    },
    {
      title: "Scope of use",
      body: "Your information is used to process orders, send order updates, promotional notices (with your consent), and analytics to improve your experience.",
    },
    {
      title: "Retention period",
      body: "Data is retained for 3 years after the last transaction, then anonymized or deleted upon request.",
    },
    {
      title: "Sharing with third parties",
      body: "We only share necessary data with: delivery partners (GHN), payment gateways (VNPay, Momo) and analytics tools (Google Analytics). We do not sell data to third parties.",
    },
    {
      title: "Data subject rights",
      body: "You have the right to access, edit, delete data and withdraw consent at any time. Visit the Account page to export or request data deletion.",
    },
    {
      title: "Security measures",
      body: "Data is encrypted in transit (SSL/TLS), passwords are hashed, and access is role-restricted.",
    },
    {
      title: "Cookies",
      body: "We use cookies to maintain login sessions and analytics. You can decline analytics cookies via the cookie banner.",
    },
    {
      title: "Contact",
      body: (
        <>
          For any questions about personal data, please contact:{" "}
          <strong className="font-mono text-bronze">privacy@minhtien.vn</strong>.
        </>
      ),
    },
  ],
};

export default async function PrivacyPolicyPage() {
  const locale = (await getLocale()) === "en" ? "en" : "vi";
  const t = await getTranslations("policies");
  const sections = SECTIONS[locale];

  return (
    <div className="container-page py-10 md:py-14">
      <div className="mx-auto max-w-3xl">
        <PageHeader
          overline="MAISON GOVERNANCE · PRIVACY"
          title={t("privacyTitle")}
          description={t("lastUpdated", { date: "01/06/2026" })}
        />

        <div className="mt-8 space-y-4">
          {sections.map((section, idx) => (
            <Reveal key={section.title} delay={idx * 0.03}>
              <section className="rounded-[2px] border border-line bg-surface p-6">
                <div className="flex items-baseline gap-3">
                  <span className="editorial-num text-xl text-bronze">
                    0{idx + 1}
                  </span>
                  <h2 className="font-display text-xl font-medium text-fg">
                    {section.title}
                  </h2>
                </div>
                <p className="mt-2.5 text-sm leading-7 text-fg-secondary">
                  {section.body}
                </p>
              </section>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}

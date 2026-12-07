import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Cormorant_Garamond, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "glisse/styles.css";
import "./globals.css";
import { ThemeProvider, type Theme } from "@/components/theme-provider";
import { CampaignProvider, DEFAULT_CAMPAIGN, type ActiveCampaignDTO } from "@/components/campaign-provider";
import { serverApi } from "@/lib/server-api";
import { Providers } from "@/components/providers";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { AnalyticsLoader } from "@/components/analytics/analytics-loader";
import { ServiceWorkerRegister } from "@/components/sw-register";
import { TawkChat } from "@/components/chat/tawk-chat";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-mono",
  weight: ["400", "500", "600"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Minh Tiến Fashion — Menswear Essentials",
    template: "%s | Minh Tiến Fashion",
  },
  description:
    "Premium menswear essentials: polo, shirts, t-shirts and sweatshirts with refined materials and modern architectural fit.",
  keywords: [
    "ao nam",
    "polo nam",
    "t-shirt nam",
    "so mi nam",
    "thoi trang nam",
    "minh tien fashion",
  ],
  authors: [{ name: "Minh Tiến Fashion" }],
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE_URL,
    siteName: "Minh Tiến Fashion",
    title: "Minh Tiến Fashion — Menswear Essentials",
    description:
      "Premium menswear essentials with refined materials and modern architectural fit.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Minh Tiến Fashion — Menswear Essentials",
    description:
      "Premium menswear essentials with refined materials and modern architectural fit.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Minh Tiến",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [locale, messages, cookieStore, campaignRes] = await Promise.all([
    getLocale(),
    getMessages(),
    cookies(),
    serverApi.getActiveCampaign(),
  ]);
  const initialTheme: Theme =
    cookieStore.get("mtf_theme")?.value === "dark" ? "dark" : "light";
  const activeCampaign: ActiveCampaignDTO =
    (campaignRes?.campaign as ActiveCampaignDTO | undefined) ?? DEFAULT_CAMPAIGN;

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Minh Tiến Fashion",
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo.png`,
    sameAs: [],
  };

  const siteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Minh Tiến Fashion",
    url: SITE_URL,
    inLanguage: ["vi", "en"],
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/search?q={query}`,
      "query-input": "required name=query",
    },
  };

  return (
    <html
      lang={locale}
      data-theme={initialTheme}
      data-campaign={activeCampaign.themeKey || "classic"}
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="bg-canvas font-sans text-fg antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeProvider initialTheme={initialTheme}>
            <CampaignProvider campaign={activeCampaign}>
              <Providers>
                <StorefrontShell>{children}</StorefrontShell>
                <AnalyticsLoader />
                <ServiceWorkerRegister />
                <TawkChat />
              </Providers>
            </CampaignProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(orgLd).replace(/</g, "\\u003c"),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(siteLd).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}

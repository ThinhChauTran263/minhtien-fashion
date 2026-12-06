import Link from "next/link";
import {
  Banknote,
  CreditCard,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Music2,
  Phone,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { NewsletterForm } from "@/components/newsletter-form";
import { SilkShaderCanvas } from "@/components/motion/silk-shader-canvas";
import { FooterWordmark } from "@/components/layout/footer-wordmark";
import { sanitizeExternalUrl } from "@/lib/security";

const socials = [
  { href: "https://facebook.com/minhtienfashion", icon: Facebook, key: "facebook" },
  { href: "https://instagram.com/minhtienfashion", icon: Instagram, key: "instagram" },
  { href: "https://tiktok.com/@minhtienfashion", icon: Music2, key: "tiktok" },
] as const;

export function Footer() {
  const t = useTranslations("footer");
  const tc = useTranslations("chrome");

  return (
    <footer
      className="relative mt-10 overflow-hidden border-t border-line bg-elevated text-fg-secondary"
    >
      {/* Dual-theme monochrome silk satin backdrop */}
      <SilkShaderCanvas intensity={0.72} className="opacity-85" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-canvas/70 via-canvas/45 to-canvas/85"
      />

      <div className="container-page relative z-10 pt-16 pb-10">
        {/* Scrolltide Drop-a-Line Nocturne closing band */}
        <div className="grid grid-cols-1 gap-8 border border-line bg-surface/75 p-6 backdrop-blur-md sm:p-8 md:grid-cols-[1.2fr_1fr] md:items-center md:p-10">
          <div>
            <p className="font-mono text-overline uppercase text-bronze">
              {t("newsletterOverline")}
            </p>
            <h3 className="mt-3 font-display text-3xl font-medium leading-tight text-fg md:text-4xl">
              {t("newsletterTitle")}
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-6 text-fg-secondary">
              {t("newsletterText")}
            </p>
          </div>
          <NewsletterForm />
        </div>

        {/* 4 clean columns */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="col-span-2 md:col-span-1">
            <p className="font-display text-2xl font-medium uppercase tracking-[0.22em] text-fg">
              MINH TIẾN
            </p>
            <p className="mt-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.28em] text-bronze">
              {tc("tagline")}
            </p>
            <p className="mt-4 max-w-xs text-sm leading-6 text-fg-secondary">
              {t("brandDesc")}
            </p>
            <div className="mt-5 flex items-center gap-2">
              {socials.map((s) => (
                <a
                  key={s.key}
                  href={sanitizeExternalUrl(s.href)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={tc(`social.${s.key}`)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-line bg-transparent text-fg-secondary transition-[border-color,color,background-color,transform] duration-200 ease-out-ui active:scale-95 [@media(hover:hover)_and_(pointer:fine)]:hover:border-line-strong [@media(hover:hover)_and_(pointer:fine)]:hover:bg-tint [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                >
                  <s.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label={t("products")}>
            <h4 className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-fg-muted">
              {t("products")}
            </h4>
            <ul className="space-y-0.5 text-sm">
              <li>
                <Link href="/ao-co-co" className="inline-flex min-h-[44px] items-center text-fg-secondary transition-colors hover:text-fg">
                  {t("collared")}
                </Link>
              </li>
              <li>
                <Link href="/ao-co-tron" className="inline-flex min-h-[44px] items-center text-fg-secondary transition-colors hover:text-fg">
                  {t("roundneck")}
                </Link>
              </li>
              <li>
                <Link href="/products" className="inline-flex min-h-[44px] items-center text-fg-secondary transition-colors hover:text-fg">
                  {t("all")}
                </Link>
              </li>
              <li>
                <Link href="/flash-sale" className="inline-flex min-h-[44px] items-center text-fg-secondary transition-colors hover:text-fg">
                  {t("flashSale")}
                </Link>
              </li>
              <li>
                <Link href="/dat-may" className="inline-flex min-h-[44px] items-center text-fg-secondary transition-colors hover:text-fg">
                  {tc("tailoring")}
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label={t("support")}>
            <h4 className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-fg-muted">
              {tc("policies")}
            </h4>
            <ul className="space-y-0.5 text-sm">
              <li>
                <Link href="/size-guide" className="inline-flex min-h-[44px] items-center text-fg-secondary transition-colors hover:text-fg">
                  {t("sizeGuide")}
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="inline-flex min-h-[44px] items-center text-fg-secondary transition-colors hover:text-fg">
                  {t("returnPolicy")}
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="inline-flex min-h-[44px] items-center text-fg-secondary transition-colors hover:text-fg">
                  {tc("shippingPolicy")}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="inline-flex min-h-[44px] items-center text-fg-secondary transition-colors hover:text-fg">
                  {t("faq")}
                </Link>
              </li>
              <li>
                <Link href="/compare" className="inline-flex min-h-[44px] items-center text-fg-secondary transition-colors hover:text-fg">
                  {t("compare")}
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h4 className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-fg-muted">
              {t("contact")}
            </h4>
            <ul className="space-y-1 text-sm">
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                <a href="mailto:hotro@minhtien.vn" className="inline-flex min-h-[44px] items-center transition-colors hover:text-fg">
                  hotro@minhtien.vn
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                <a href="tel:19006363" className="inline-flex min-h-[44px] items-center font-mono tabular-nums transition-colors hover:text-fg">
                  1900 6363
                </a>
              </li>
              <li className="flex min-h-[44px] items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                <span>{tc("address")}</span>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
              <span className="flex items-center gap-1.5 text-xs text-fg-secondary">
                <Truck className="h-4 w-4 text-bronze" aria-hidden="true" />
                {tc("freeshipShort")}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-fg-secondary">
                <ShieldCheck className="h-4 w-4 text-bronze" aria-hidden="true" />
                {tc("codSecure")}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-line pt-6 md:flex-row">
          <p className="font-mono text-xs text-fg-muted">
            {t("copyright", { year: new Date().getFullYear() })}
          </p>

          <div className="flex items-center gap-2" aria-label={tc("paymentMethods")}>
            <span className="flex items-center gap-1.5 rounded-[2px] border border-line bg-surface/60 px-2.5 py-1.5 font-mono text-xs text-fg-secondary">
              <Banknote className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
              COD
            </span>
            <span className="flex items-center gap-1.5 rounded-[2px] border border-line bg-surface/60 px-2.5 py-1.5 font-mono text-xs text-fg-secondary">
              <CreditCard className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
              VNPay
            </span>
            <span className="flex items-center gap-1.5 rounded-[2px] border border-line bg-surface/60 px-2.5 py-1.5 font-mono text-xs text-fg-secondary">
              <Wallet className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
              MoMo
            </span>
          </div>

          <nav className="flex items-center gap-5 text-xs" aria-label={tc("legalNav")}>
            <Link href="/terms" className="inline-flex min-h-[44px] items-center text-fg-muted transition-colors hover:text-fg">
              {tc("terms")}
            </Link>
            <Link href="/privacy-policy" className="inline-flex min-h-[44px] items-center text-fg-muted transition-colors hover:text-fg">
              {tc("privacy")}
            </Link>
          </nav>
        </div>

        {/* Edge-to-edge fitText wordmark */}
        <FooterWordmark text="MINH TIẾN" />
      </div>
    </footer>
  );
}

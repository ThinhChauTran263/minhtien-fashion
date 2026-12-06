import Link from "next/link";
import { Search } from "lucide-react";
import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations();
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-canvas px-4 py-16">
      <div className="liquid-glass-card w-full max-w-lg p-8 text-center sm:p-12">
        <p className="font-display text-7xl font-medium italic tracking-tight text-bronze sm:text-8xl">
          404
        </p>
        <h1 className="mt-4 font-display text-3xl font-semibold text-fg">
          {t("notFound.title")}
        </h1>
        <p className="mt-2.5 text-sm leading-6 text-fg-secondary">
          {t("notFound.text")}
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn-primary w-full sm:w-auto">
            {t("common.backHome")}
          </Link>
          <Link href="/products" className="btn-outline w-full gap-2 sm:w-auto">
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{t("common.viewProducts")}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

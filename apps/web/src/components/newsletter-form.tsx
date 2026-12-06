"use client";

import { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { newsletterApi } from "@/lib/api";

export function NewsletterForm() {
  const t = useTranslations("newsletter");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handle = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await newsletterApi.subscribe(email);
      setDone(true);
      toast.success(t("success"));
      setEmail("");
    } catch (err: any) {
      toast.error(err.response?.data?.message || t("error"));
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-success/35 bg-success-light px-5 py-2.5 text-sm font-medium text-success md:ml-auto">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{t("success")}</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={handle}
      className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row md:ml-auto"
    >
      <div className="relative flex-1">
        <Mail
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
          aria-hidden="true"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={t("placeholder")}
          aria-label={t("placeholder")}
          className="input pl-10"
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="btn-primary whitespace-nowrap px-6"
      >
        {submitting ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}

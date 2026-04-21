"use client";

import Link from "next/link";
import { PageHero } from "@/components/common/page-hero";
import { PageContainer } from "@/components/layout/page-container";
import { useI18n } from "@/components/i18n/locale-provider";
import { getContactHref } from "@/lib/site-config";

const contactCopy = {
  ja: {
    eyebrow: "Contact",
    title: "お問い合わせ",
    description:
      "ご意見、ご要望、不具合報告、掲載内容に関するご連絡は、こちらのフォームからお送りください。",
    highlights: ["お問い合わせフォーム", "不具合報告", "ご要望受付"],
    contactTitle: "お問い合わせ窓口",
    contactLabel: "Google フォーム",
    contactCta: "フォームを開く",
    guideTitle: "連絡時にあると助かる情報",
    guideItems: [
      "利用していたページ URL",
      "利用端末やブラウザ",
      "起きた内容と再現手順",
      "必要ならスクリーンショット",
    ],
    responseTitle: "ご案内",
    responseText:
      "内容を確認のうえ、必要に応じて対応します。返信や反映までに時間をいただく場合があります。",
  },
  en: {
    eyebrow: "Contact",
    title: "Contact",
    description:
      "For feedback, feature requests, bug reports, or content-related inquiries, please use the form below.",
    highlights: ["Contact form", "Bug reports", "Requests welcome"],
    contactTitle: "Contact channel",
    contactLabel: "Google Form",
    contactCta: "Open the form",
    guideTitle: "Helpful details to include",
    guideItems: [
      "The page URL you were using",
      "Your browser and device",
      "What happened and how to reproduce it",
      "A screenshot if it helps",
    ],
    responseTitle: "Notes",
    responseText:
      "We will review submissions and respond when needed. Please note that replies or updates may take some time.",
  },
} as const;

export function ContactPageContent() {
  const { locale } = useI18n();
  const copy = contactCopy[locale];
  const contactHref = getContactHref();

  return (
    <main className="pb-16 sm:pb-20">
      <PageContainer className="py-6 sm:py-8 lg:py-10">
        <PageHero
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.description}
        >
          <div className="flex flex-wrap gap-2">
            {copy.highlights.map((highlight) => (
              <span key={highlight} className="status-pill" data-tone="accent">
                {highlight}
              </span>
            ))}
          </div>
        </PageHero>
      </PageContainer>

      <PageContainer className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="panel-card px-6 py-6 sm:px-7">
          <p className="section-eyebrow">{copy.contactTitle}</p>
          <div className="mt-4 rounded-[24px] bg-white/60 p-5">
            <p className="text-base font-semibold text-foreground">
              {copy.contactLabel}
            </p>
            <p className="mt-2 text-sm leading-7 text-muted break-all">
              {contactHref}
            </p>
            <Link
              href={contactHref}
              className="btn btn-primary mt-4"
              target="_blank"
              rel="noreferrer"
            >
              {copy.contactCta}
            </Link>
          </div>

          <div className="soft-divider mt-6 pt-6">
            <h2 className="text-lg font-semibold text-foreground">
              {copy.guideTitle}
            </h2>
            <ul className="mt-4 space-y-2 text-sm leading-7 text-muted">
              {copy.guideItems.map((item) => (
                <li key={item} className="rounded-2xl bg-white/55 px-4 py-3">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <aside className="space-y-4">
          <section className="subtle-card px-5 py-5">
            <h2 className="text-sm font-semibold text-foreground">
              {copy.responseTitle}
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              {copy.responseText}
            </p>
          </section>
        </aside>
      </PageContainer>
    </main>
  );
}

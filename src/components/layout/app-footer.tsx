"use client";

import Link from "next/link";
import { useI18n } from "@/components/i18n/locale-provider";
import { PageContainer } from "@/components/layout/page-container";

const footerCopy = {
  ja: {
    summary:
      "場所集めから旅程の整理、見せやすい出力までをひとつにまとめる旅行プランナーです。",
    product: "プロダクト",
    support: "このサイトについて",
    legal: "ご利用案内",
    supportItems: [
      "旅の候補URL、移動、予定、費用、メモをまとめて管理できます",
      "日本語と英語の表示切り替えに対応しています",
      "旅程のバックアップや共有用出力にも対応しています",
    ],
    nav: {
      home: "トップ",
      plans: "旅行プラン一覧",
      privacy: "プライバシーポリシー",
      terms: "利用規約",
      contact: "お問い合わせ",
    },
    note:
      "旅の下調べから日程の整理、共有しやすい旅程づくりまで、ひとつの流れで進められるように設計しています。",
  },
  en: {
    summary:
      "A travel planner that brings together place collecting, itinerary organization, and shareable trip output.",
    product: "Product",
    support: "About this site",
    legal: "Legal",
    supportItems: [
      "Manage travel URLs, moves, plans, prices, and notes together",
      "Supports both Japanese and English",
      "Includes backup and share-friendly itinerary export",
    ],
    nav: {
      home: "Home",
      plans: "Trip plans",
      privacy: "Privacy Policy",
      terms: "Terms of Use",
      contact: "Contact",
    },
    note:
      "Designed to support the full flow from trip research to schedule planning and polished itinerary sharing.",
  },
} as const;

const footerLinks = [
  { href: "/", key: "home" },
  { href: "/plans", key: "plans" },
  { href: "/privacy", key: "privacy" },
  { href: "/terms", key: "terms" },
  { href: "/contact", key: "contact" },
] as const;

export function AppFooter() {
  const { locale } = useI18n();
  const copy = footerCopy[locale];

  return (
    <footer className="border-t border-line bg-[rgba(255,253,250,0.74)]">
      <PageContainer className="py-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)_minmax(0,0.9fr)]">
          <section className="subtle-card px-5 py-5 sm:px-6">
            <p className="section-eyebrow">{copy.product}</p>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Trip Canvas
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted">{copy.summary}</p>
            <p className="mt-4 text-xs leading-6 text-muted">{copy.note}</p>
          </section>

          <section className="subtle-card px-5 py-5 sm:px-6">
            <p className="section-eyebrow">{copy.legal}</p>
            <nav className="mt-4 flex flex-col gap-2 text-sm text-foreground">
              {footerLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-2xl px-3 py-2 transition hover:bg-white/70"
                >
                  {copy.nav[item.key]}
                </Link>
              ))}
            </nav>
          </section>

          <section className="subtle-card px-5 py-5 sm:px-6">
            <p className="section-eyebrow">{copy.support}</p>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-muted">
              {copy.supportItems.map((item) => (
                <li key={item} className="rounded-2xl bg-white/55 px-3 py-2">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </PageContainer>
    </footer>
  );
}

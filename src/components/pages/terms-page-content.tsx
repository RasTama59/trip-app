"use client";

import { InfoPageShell } from "@/components/pages/info-page-shell";
import { useI18n } from "@/components/i18n/locale-provider";

const termsCopy = {
  ja: {
    eyebrow: "Terms",
    title: "利用規約",
    description:
      "Trip Canvas の公開サイトにおける基本的な利用条件を案内するページです。",
    highlights: ["一般利用向け", "外部リンクあり", "基本ルールを掲載"],
    sections: [
      {
        title: "サービスの概要",
        paragraphs: [
          "Trip Canvas は、旅行候補の URL、メモ、移動、時間、費用などを整理し、旅程としてまとめるための Web アプリです。",
          "本サービスの内容、画面、提供機能は、予告なく変更・停止・終了されることがあります。",
        ],
      },
      {
        title: "利用者の責任",
        paragraphs: [
          "旅行日程、予約、移動手段、料金、営業時間、外部サイトの内容については、利用者ご自身で最新情報を確認してください。",
          "本サービスを利用して作成した計画に基づく行動や意思決定は、利用者ご自身の責任で行うものとします。",
        ],
      },
      {
        title: "禁止事項",
        paragraphs: [
          "法令または公序良俗に反する行為、本サービスの運営を妨害する行為、第三者の権利を侵害する行為は禁止します。",
        ],
        bullets: [
          "不正アクセスや過度な負荷を与える行為",
          "虚偽情報の登録や、第三者の権利侵害につながる利用",
          "広告審査や検索評価を不正に操作する目的の利用",
        ],
      },
      {
        title: "免責事項",
        paragraphs: [
          "本サービスは現状有姿で提供され、特定目的への適合性、完全性、継続性、正確性を保証するものではありません。",
          "本サービスの利用または利用不能によって生じた損害について、運営者は法令上許される範囲で責任を負いません。",
        ],
      },
    ],
    asideTitle: "掲載内容について",
    asideDescription:
      "このページはサービス利用時の基本ルールをまとめたものです。必要に応じて内容を更新する場合があります。",
    asideItems: [
      "旅程や外部リンクの利用はご自身の判断で行ってください",
      "掲載情報は予告なく変更される場合があります",
      "お問い合わせは専用フォームから受け付けています",
    ],
  },
  en: {
    eyebrow: "Terms",
    title: "Terms of Use",
    description:
      "This page outlines the basic terms for using the public Trip Canvas website.",
    highlights: ["Public-facing", "External links", "Basic rules"],
    sections: [
      {
        title: "Service overview",
        paragraphs: [
          "Trip Canvas is a web application for organizing travel URLs, notes, moves, times, prices, and itinerary pieces into a single trip plan.",
          "The interface, features, and availability of the service may change, pause, or end without prior notice.",
        ],
      },
      {
        title: "User responsibility",
        paragraphs: [
          "Users are responsible for checking the latest details for reservations, transportation, prices, opening hours, and any third-party content linked from the service.",
          "Any action or decision based on a plan created with this service is made at the user's own risk.",
        ],
      },
      {
        title: "Prohibited conduct",
        paragraphs: [
          "You must not use the service in a way that violates laws, public policy, the rights of others, or the operation of the service itself.",
        ],
        bullets: [
          "Unauthorized access or actions that place excessive load on the service",
          "Uploading false information or using the service in a way that harms third-party rights",
          "Using the service to manipulate ad review or search evaluation unfairly",
        ],
      },
      {
        title: "Disclaimer",
        paragraphs: [
          "The service is provided on an 'as is' basis and no warranty is made regarding fitness for purpose, completeness, continuity, or accuracy.",
          "To the extent permitted by law, the operator is not liable for damages arising from the use of, or inability to use, the service.",
        ],
      },
    ],
    asideTitle: "About this page",
    asideDescription:
      "This page summarizes the basic rules for using the service. The content may be updated when needed.",
    asideItems: [
      "Use itinerary information and external links at your own discretion",
      "Published information may change without notice",
      "Inquiries are accepted through the contact form",
    ],
  },
} as const;

export function TermsPageContent() {
  const { locale } = useI18n();
  const copy = termsCopy[locale];

  return (
    <InfoPageShell
      eyebrow={copy.eyebrow}
      title={copy.title}
      description={copy.description}
      highlights={copy.highlights}
      sections={copy.sections}
      asideTitle={copy.asideTitle}
      asideDescription={copy.asideDescription}
      asideItems={copy.asideItems}
    />
  );
}

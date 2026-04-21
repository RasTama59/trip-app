"use client";

import { InfoPageShell } from "@/components/pages/info-page-shell";
import { useI18n } from "@/components/i18n/locale-provider";
import { getContactHref } from "@/lib/site-config";

const privacyCopy = {
  ja: {
    eyebrow: "Privacy",
    title: "プライバシーポリシー",
    description:
      "Trip Canvas はローカルファーストの旅行プランナーです。ブラウザ内保存を基本にしつつ、分析や広告設定についてもここで案内します。",
    highlights: ["ローカル保存", "IndexedDB", "GA4 対応", "AdSense 対応"],
    sections: [
      {
        title: "収集する情報",
        paragraphs: [
          "旅行プラン、旅のピース、メモ、日程、費用などの主要データは、主にあなたのブラウザ内の IndexedDB に保存されます。",
          "表示言語などの軽い UI 設定は localStorage を利用します。これらのローカルデータは、通常このアプリの運営者サーバーへ送信されません。",
        ],
      },
      {
        title: "分析ツールについて",
        paragraphs: [
          "Google Analytics 4 が有効化されている場合、閲覧ページや利用状況に関するデータが Google に送信されることがあります。",
          "この計測は、サイト改善や導線確認のために利用されます。実際の送信有無は、公開時の設定に依存します。",
        ],
      },
      {
        title: "広告配信について",
        paragraphs: [
          "Google AdSense が有効化されている場合、広告表示や不正防止、レポートのために Google が Cookie や類似技術を利用することがあります。",
          "広告配信を行う際は、必要に応じて Google の同意管理プラットフォームや、お住まいの地域で求められる同意取得手段をあわせて設定してください。",
        ],
      },
      {
        title: "外部サービスとエクスポート",
        paragraphs: [
          "旅のピースに保存した URL を開くと、外部サイトや地図サービスへ移動します。移動先サイトの取扱いは各サービスのポリシーをご確認ください。",
          "JSON や旅程 HTML を出力した場合、そのファイルの管理は利用者ご自身の責任で行ってください。",
        ],
      },
    ],
    asideTitle: "お問い合わせ",
    asideDescription:
      "個人情報や掲載内容に関するご連絡は、下記フォームから受け付けています。",
    asideItems: [
      "分析や広告機能の有効化状況は、運用内容に応じて変わる場合があります",
      "Cookie や同意取得が必要な地域では、追加の案内が表示されることがあります",
      "外部サービスへ移動した先の取扱いは各サービスの規約をご確認ください",
    ],
    contactAction: "お問い合わせフォームを開く",
    contactLabel: "Google フォーム",
  },
  en: {
    eyebrow: "Privacy",
    title: "Privacy Policy",
    description:
      "Trip Canvas is a local-first trip planner. This page explains browser storage and the optional analytics or advertising features that may be enabled.",
    highlights: ["Local-first", "IndexedDB", "GA4-ready", "AdSense-ready"],
    sections: [
      {
        title: "Data stored in the app",
        paragraphs: [
          "Trip plans, trip pieces, notes, schedules, and prices are primarily stored in your browser using IndexedDB.",
          "Light UI preferences such as the selected language are stored in localStorage. These local records are not normally sent to an application server run by the site owner.",
        ],
      },
      {
        title: "Analytics",
        paragraphs: [
          "If Google Analytics 4 is enabled, page views and general usage data may be sent to Google.",
          "This measurement is used to understand usage and improve the site. Whether analytics is active depends on the production configuration.",
        ],
      },
      {
        title: "Advertising",
        paragraphs: [
          "If Google AdSense is enabled, Google may use cookies or similar technologies for ad delivery, reporting, and fraud prevention.",
          "When ads are active, additional consent messaging may also be required depending on the regions where visitors are located.",
        ],
      },
      {
        title: "External services and exports",
        paragraphs: [
          "Opening a saved URL moves you to third-party websites or map services. Please review the policies of those services separately.",
          "If you export JSON or itinerary HTML files, you are responsible for managing those files after download.",
        ],
      },
    ],
    asideTitle: "Contact",
    asideDescription:
      "Questions about privacy or published content can be sent through the form below.",
    asideItems: [
      "Analytics and advertising features may vary depending on how the site is operated",
      "Extra consent messaging may appear in regions where it is required",
      "Please review the policies of third-party services after leaving this site",
    ],
    contactAction: "Open the contact form",
    contactLabel: "Google Form",
  },
} as const;

export function PrivacyPageContent() {
  const { locale } = useI18n();
  const copy = privacyCopy[locale];
  const contactHref = getContactHref();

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
      contactAction={copy.contactAction}
      contactHref={contactHref}
      contactLabel={copy.contactLabel}
    />
  );
}

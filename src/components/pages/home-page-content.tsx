"use client";

import { useI18n } from "@/components/i18n/locale-provider";
import { PageHero } from "@/components/common/page-hero";
import { PageContainer } from "@/components/layout/page-container";
import { TripManagerSection } from "@/components/trips/trip-manager-section";

const homeDetailCopy = {
  ja: {
    featuresTitle: "このサイトでできること",
    features: [
      {
        title: "旅のピースをひとまとめに",
        description:
          "行きたい場所の URL だけでなく、移動、予定、時間、費用、メモをひとつの流れで整理できます。",
      },
      {
        title: "大きめキャンバスで組み替え",
        description:
          "日ごとの列へドラッグしながら、順番の入れ替えや仮置きを直感的に進められます。",
      },
      {
        title: "共有しやすい形へ仕上げる",
        description:
          "JSON 保存だけでなく、見せやすい旅程 HTML へ整えて出力できます。",
      },
      {
        title: "ローカルファーストで使える",
        description:
          "ブラウザ内保存を中心にしながら、気軽に試行錯誤しやすい構成になっています。",
      },
    ],
    publishingTitle: "使い方のイメージ",
    publishingItems: [
      "行きたい場所や移動候補を追加する",
      "日程ごとのキャンバスに並べて流れを整える",
      "メモや時間、費用を加えて旅程として仕上げる",
    ],
  },
  en: {
    featuresTitle: "What this site can do",
    features: [
      {
        title: "Keep every trip piece together",
        description:
          "You can organize place URLs, moves, plans, times, prices, and notes in one travel flow.",
      },
      {
        title: "Rearrange on a spacious canvas",
        description:
          "Drag items between day columns and reshuffle the flow without losing the bigger picture.",
      },
      {
        title: "Polish it for sharing",
        description:
          "In addition to JSON backups, you can export a cleaner itinerary HTML layout for sharing.",
      },
      {
        title: "Built around local-first use",
        description:
          "The app stores data in the browser so it stays easy to try ideas and keep refining your plan.",
      },
    ],
    publishingTitle: "How it flows",
    publishingItems: [
      "Add places, moves, and ideas you want to keep",
      "Arrange them on the day-based canvas",
      "Refine the itinerary with notes, time ranges, and prices",
    ],
  },
} as const;

export function HomePageContent() {
  const { locale, t } = useI18n();
  const detailCopy = homeDetailCopy[locale];

  return (
    <main className="pb-16 sm:pb-20">
      <PageContainer className="py-6 sm:py-8 lg:py-10">
        <PageHero
          eyebrow={t("home.hero.eyebrow")}
          title={t("home.hero.title")}
          description={t("home.hero.description")}
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="stat-card px-4 py-4">
              <p className="text-xs font-medium tracking-[0.14em] text-muted">
                {t("home.stat.storage.label")}
              </p>
              <p className="mt-2 text-sm font-semibold text-foreground">
                {t("home.stat.storage.value")}
              </p>
            </div>
            <div className="stat-card px-4 py-4">
              <p className="text-xs font-medium tracking-[0.14em] text-muted">
                {t("home.stat.purpose.label")}
              </p>
              <p className="mt-2 text-sm font-semibold text-foreground">
                {t("home.stat.purpose.value")}
              </p>
            </div>
            <div className="stat-card px-4 py-4">
              <p className="text-xs font-medium tracking-[0.14em] text-muted">
                {t("home.stat.style.label")}
              </p>
              <p className="mt-2 text-sm font-semibold text-foreground">
                {t("home.stat.style.value")}
              </p>
            </div>
          </div>
        </PageHero>
      </PageContainer>

      <PageContainer className="space-y-8">
        <section className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)]">
          <div className="panel-card px-6 py-6 sm:px-7">
            <p className="section-eyebrow">{detailCopy.featuresTitle}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {detailCopy.features.map((feature) => (
                <article
                  key={feature.title}
                  className="subtle-card px-4 py-4 sm:px-5"
                >
                  <h2 className="text-base font-semibold text-foreground">
                    {feature.title}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-muted">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <aside className="panel-card px-6 py-6">
            <p className="section-eyebrow">{detailCopy.publishingTitle}</p>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-muted">
              {detailCopy.publishingItems.map((item) => (
                <li key={item} className="rounded-2xl bg-white/58 px-4 py-3">
                  {item}
                </li>
              ))}
            </ul>
          </aside>
        </section>

        <TripManagerSection />
      </PageContainer>
    </main>
  );
}

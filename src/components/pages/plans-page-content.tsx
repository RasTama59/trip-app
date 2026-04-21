"use client";

import { useI18n } from "@/components/i18n/locale-provider";
import { PageHero } from "@/components/common/page-hero";
import { PageContainer } from "@/components/layout/page-container";
import { TripManagerSection } from "@/components/trips/trip-manager-section";

export function PlansPageContent() {
  const { t } = useI18n();

  return (
    <main className="pb-16 sm:pb-20">
      <PageContainer className="py-6 sm:py-8 lg:py-10">
        <PageHero
          eyebrow={t("plans.hero.eyebrow")}
          title={t("plans.hero.title")}
          description={t("plans.hero.description")}
        >
          <div className="flex flex-wrap gap-2">
            <span className="status-pill" data-tone="accent">
              {t("plans.badge.cards")}
            </span>
            <span className="status-pill" data-tone="neutral">
              {t("plans.badge.mobile")}
            </span>
            <span className="status-pill" data-tone="neutral">
              {t("plans.badge.local")}
            </span>
          </div>
        </PageHero>
      </PageContainer>

      <PageContainer className="space-y-8">
        <TripManagerSection />
      </PageContainer>
    </main>
  );
}

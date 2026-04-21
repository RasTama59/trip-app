"use client";

import Link from "next/link";
import { useI18n } from "@/components/i18n/locale-provider";
import { PageContainer } from "@/components/layout/page-container";

const navigationItems = [
  { href: "/", key: "header.nav.home" },
  { href: "/plans", key: "header.nav.plans" },
] as const;

export function AppHeader() {
  const { locale, setLocale, t } = useI18n();

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-[rgba(251,248,243,0.86)] backdrop-blur-xl">
      <PageContainer className="py-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-accent-strong">
              {t("header.tagline")}
            </p>
            <Link
              href="/"
              className="mt-1 inline-flex items-center gap-2 text-base font-semibold tracking-tight text-foreground"
            >
              {t("header.brand")}
            </Link>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
            <nav className="flex items-center gap-2 overflow-x-auto pb-1 text-sm text-muted [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="btn btn-ghost min-h-10 shrink-0 px-4 py-2 text-sm font-medium"
                >
                  {t(item.key)}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-muted">
                {t("locale.label")}
              </span>
              <div className="rounded-full border border-line bg-white/80 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setLocale("ja");
                  }}
                  className={[
                    "rounded-full px-3 py-1.5 text-sm font-medium transition",
                    locale === "ja"
                      ? "bg-accent text-white"
                      : "text-foreground hover:bg-background",
                  ].join(" ")}
                >
                  {t("locale.ja")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLocale("en");
                  }}
                  className={[
                    "rounded-full px-3 py-1.5 text-sm font-medium transition",
                    locale === "en"
                      ? "bg-accent text-white"
                      : "text-foreground hover:bg-background",
                  ].join(" ")}
                >
                  {t("locale.en")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    </header>
  );
}

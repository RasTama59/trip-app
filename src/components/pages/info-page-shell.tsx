import Link from "next/link";
import type { ReactNode } from "react";
import { PageHero } from "@/components/common/page-hero";
import { PageContainer } from "@/components/layout/page-container";

type InfoPageSection = {
  title: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
};

type InfoPageShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  highlights: readonly string[];
  sections: readonly InfoPageSection[];
  asideTitle: string;
  asideDescription: string;
  asideItems: readonly string[];
  contactLabel?: string;
  contactHref?: string;
  contactAction?: string;
  afterAside?: ReactNode;
};

export function InfoPageShell({
  eyebrow,
  title,
  description,
  highlights,
  sections,
  asideTitle,
  asideDescription,
  asideItems,
  contactLabel,
  contactHref,
  contactAction,
  afterAside,
}: InfoPageShellProps) {
  return (
    <main className="pb-16 sm:pb-20">
      <PageContainer className="py-6 sm:py-8 lg:py-10">
        <PageHero eyebrow={eyebrow} title={title} description={description}>
          <div className="flex flex-wrap gap-2">
            {highlights.map((highlight) => (
              <span key={highlight} className="status-pill" data-tone="accent">
                {highlight}
              </span>
            ))}
          </div>
        </PageHero>
      </PageContainer>

      <PageContainer className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="space-y-4">
          {sections.map((section) => (
            <section key={section.title} className="panel-card px-6 py-6 sm:px-7">
              <h2 className="text-lg font-semibold text-foreground">
                {section.title}
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-7 text-muted sm:text-[0.95rem]">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              {section.bullets?.length ? (
                <ul className="mt-4 space-y-2 text-sm leading-7 text-muted sm:text-[0.95rem]">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="rounded-2xl bg-white/55 px-4 py-3"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        <aside className="space-y-4">
          <section className="panel-card px-6 py-6">
            <p className="section-eyebrow">{asideTitle}</p>
            <p className="mt-4 text-sm leading-7 text-muted">
              {asideDescription}
            </p>
            <ul className="mt-4 space-y-2 text-sm leading-7 text-muted">
              {asideItems.map((item) => (
                <li key={item} className="rounded-2xl bg-white/60 px-4 py-3">
                  {item}
                </li>
              ))}
            </ul>
            {contactLabel && contactHref && contactAction ? (
              <Link
                href={contactHref}
                className="btn btn-primary mt-5 w-full"
                target={contactHref.startsWith("http") ? "_blank" : undefined}
                rel={contactHref.startsWith("http") ? "noreferrer" : undefined}
              >
                {contactAction}
              </Link>
            ) : null}
          </section>
          {afterAside}
        </aside>
      </PageContainer>
    </main>
  );
}

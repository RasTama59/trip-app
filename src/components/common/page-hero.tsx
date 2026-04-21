import type { ReactNode } from "react";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  aside?: ReactNode;
  children?: ReactNode;
};

export function PageHero({
  eyebrow,
  title,
  description,
  aside,
  children,
}: PageHeroProps) {
  return (
    <section className="page-hero px-6 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
      <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 max-w-4xl">
          <p className="section-eyebrow">{eyebrow}</p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[2.8rem]">
            {title}
          </h1>
          <p className="mt-5 max-w-3xl text-sm leading-8 text-muted sm:text-base">
            {description}
          </p>
          {children ? <div className="mt-6">{children}</div> : null}
        </div>

        {aside ? <div className="relative z-10 shrink-0 lg:w-[330px]">{aside}</div> : null}
      </div>
    </section>
  );
}

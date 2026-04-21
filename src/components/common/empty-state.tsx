import Link from "next/link";

type EmptyStateProps = {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
};

export function EmptyState({
  title,
  description,
  actionHref,
  actionLabel,
}: EmptyStateProps) {
  return (
    <div className="empty-state-card px-6 py-8 text-center sm:px-8 sm:py-10">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-accent-strong shadow-sm shadow-black/5">
        <span className="text-lg font-semibold">旅</span>
      </div>
      <p className="mt-5 text-lg font-semibold tracking-tight text-foreground">
        {title}
      </p>
      <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-muted sm:text-base">
        {description}
      </p>
      {actionHref && actionLabel ? (
        <Link href={actionHref} className="btn btn-secondary mt-6">
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}

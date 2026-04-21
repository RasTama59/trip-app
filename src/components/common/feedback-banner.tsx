import type { ReactNode } from "react";

type FeedbackTone = "neutral" | "success" | "error" | "warning";

type FeedbackBannerProps = {
  tone?: FeedbackTone;
  title?: string;
  message: string;
  action?: ReactNode;
  className?: string;
};

export function FeedbackBanner({
  tone = "neutral",
  title,
  message,
  action,
  className = "",
}: FeedbackBannerProps) {
  return (
    <div
      className={`feedback-banner ${className}`.trim()}
      data-tone={tone}
      aria-live="polite"
    >
      {title ? <p className="text-sm font-semibold">{title}</p> : null}
      <p className={title ? "mt-1 text-sm leading-7" : "text-sm leading-7"}>
        {message}
      </p>
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

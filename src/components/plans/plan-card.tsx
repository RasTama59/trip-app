import {
  travelPlanCategoryLabels,
  travelPlanStatusLabels,
} from "@/lib/mock-plans";
import type { TravelPlanStatus, TravelPlanSummary } from "@/types/plan";

const statusToneClasses: Record<TravelPlanStatus, string> = {
  draft: "bg-stone-200 text-stone-700",
  planning: "bg-accent-soft text-accent-strong",
  ready: "bg-sky-100 text-sky-700",
};

type PlanCardProps = {
  plan: TravelPlanSummary;
};

export function PlanCard({ plan }: PlanCardProps) {
  return (
    <article className="rounded-[28px] border border-line bg-surface p-5 shadow-sm shadow-black/5 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/8 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{plan.destination}</p>
          <h3 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
            {plan.title}
          </h3>
        </div>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusToneClasses[plan.status]}`}
        >
          {travelPlanStatusLabels[plan.status]}
        </span>
      </div>

      <p className="mt-4 text-sm leading-7 text-muted">{plan.note}</p>

      <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
        <div className="rounded-2xl bg-background p-3">
          <dt className="text-xs font-medium tracking-[0.14em] text-muted">
            予定時期
          </dt>
          <dd className="mt-2 font-semibold text-foreground">
            {plan.travelPeriodLabel}
          </dd>
        </div>
        <div className="rounded-2xl bg-background p-3">
          <dt className="text-xs font-medium tracking-[0.14em] text-muted">
            保存URL
          </dt>
          <dd className="mt-2 font-semibold text-foreground">
            {plan.savedUrlCount}件
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-wrap gap-2">
        {plan.categories.map((category) => (
          <span
            key={category}
            className="rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent-strong"
          >
            {travelPlanCategoryLabels[category]}
          </span>
        ))}
      </div>

      <p className="mt-4 text-xs text-muted">{plan.updatedAtLabel}</p>
    </article>
  );
}

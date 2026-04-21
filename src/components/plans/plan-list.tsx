import { EmptyState } from "@/components/common/empty-state";
import { PlanCard } from "@/components/plans/plan-card";
import type { TravelPlanSummary } from "@/types/plan";

type PlanListProps = {
  title: string;
  description: string;
  plans: ReadonlyArray<TravelPlanSummary>;
  emptyTitle: string;
  emptyDescription: string;
  actionHref?: string;
  actionLabel?: string;
};

export function PlanList({
  title,
  description,
  plans,
  emptyTitle,
  emptyDescription,
  actionHref,
  actionLabel,
}: PlanListProps) {
  return (
    <section className="space-y-5">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {title}
        </h2>
        <p className="max-w-3xl text-sm leading-7 text-muted sm:text-base">
          {description}
        </p>
      </div>

      {plans.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          actionHref={actionHref}
          actionLabel={actionLabel}
        />
      )}
    </section>
  );
}

import { EmptyState } from "@/components/common/empty-state";
import { useI18n } from "@/components/i18n/locale-provider";
import type { Spot, UpdateSpotInput } from "@/types";
import { SpotEditorCard } from "./spot-editor-card";

type DayTagOption = {
  value: string;
  label: string;
};

type SpotEditorListProps = {
  spots: ReadonlyArray<Spot>;
  dayTagOptions: ReadonlyArray<DayTagOption>;
  overlapMessagesBySpotId?: ReadonlyMap<Spot["id"], readonly string[]>;
  onSaveSpot: (spotId: Spot["id"], updates: UpdateSpotInput) => Promise<void>;
  onDeleteSpot: (spot: Spot) => Promise<void>;
};

export function SpotEditorList({
  spots,
  dayTagOptions,
  overlapMessagesBySpotId,
  onSaveSpot,
  onDeleteSpot,
}: SpotEditorListProps) {
  const { t } = useI18n();

  if (spots.length === 0) {
    return (
      <EmptyState
        title={t("spotEditorList.emptyTitle")}
        description={t("spotEditorList.emptyDescription")}
      />
    );
  }

  return (
    <ul className="space-y-4">
      {spots.map((spot) => (
        <SpotEditorCard
          key={`${spot.id}:${spot.updatedAt}`}
          spot={spot}
          dayTagOptions={dayTagOptions}
          overlapMessages={overlapMessagesBySpotId?.get(spot.id) ?? []}
          onSaveSpot={onSaveSpot}
          onDeleteSpot={onDeleteSpot}
        />
      ))}
    </ul>
  );
}

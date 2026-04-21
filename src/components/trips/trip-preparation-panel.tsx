"use client";

import { useMemo, useState, type FormEvent } from "react";
import { FeedbackBanner } from "@/components/common/feedback-banner";
import { useI18n } from "@/components/i18n/locale-provider";
import type { Trip, TripPackingItem } from "@/types";

type TripPreparationPanelProps = {
  trip: Trip;
  onAddPackingItem: (label: string) => Promise<void>;
  onTogglePackingItem: (
    itemId: TripPackingItem["id"],
    checked: boolean,
  ) => Promise<void>;
  onDeletePackingItem: (itemId: TripPackingItem["id"]) => Promise<void>;
  onSaveReservationMemo: (value: string) => Promise<void>;
};

type PreparationFeedback = {
  kind: "success" | "error";
  message: string;
};

export function TripPreparationPanel({
  trip,
  onAddPackingItem,
  onTogglePackingItem,
  onDeletePackingItem,
  onSaveReservationMemo,
}: TripPreparationPanelProps) {
  const { t } = useI18n();
  const [packingInput, setPackingInput] = useState("");
  const [reservationMemoDraft, setReservationMemoDraft] = useState(
    trip.reservationMemo,
  );
  const [feedback, setFeedback] = useState<PreparationFeedback | null>(null);
  const [isSubmittingItem, setIsSubmittingItem] = useState(false);
  const [isSavingReservationMemo, setIsSavingReservationMemo] = useState(false);
  const [busyPackingItemId, setBusyPackingItemId] = useState<string | null>(null);

  const completedPackingCount = useMemo(
    () => trip.packingItems.filter((item) => item.checked).length,
    [trip.packingItems],
  );

  const handleAddPackingItem = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextLabel = packingInput.trim();

    if (nextLabel.length === 0) {
      setFeedback({
        kind: "error",
        message: t("tripPrep.validation.itemRequired"),
      });
      return;
    }

    setIsSubmittingItem(true);

    try {
      await onAddPackingItem(nextLabel);
      setPackingInput("");
      setFeedback({
        kind: "success",
        message: t("tripPrep.packing.saved"),
      });
    } catch (error) {
      setFeedback({
        kind: "error",
        message:
          error instanceof Error && error.message.trim().length > 0
            ? error.message
            : t("tripPrep.error"),
      });
    } finally {
      setIsSubmittingItem(false);
    }
  };

  const handleTogglePackingItem = async (
    packingItem: TripPackingItem,
    checked: boolean,
  ) => {
    setBusyPackingItemId(packingItem.id);

    try {
      await onTogglePackingItem(packingItem.id, checked);
      setFeedback(null);
    } catch (error) {
      setFeedback({
        kind: "error",
        message:
          error instanceof Error && error.message.trim().length > 0
            ? error.message
            : t("tripPrep.error"),
      });
    } finally {
      setBusyPackingItemId(null);
    }
  };

  const handleDeletePackingItem = async (packingItemId: TripPackingItem["id"]) => {
    setBusyPackingItemId(packingItemId);

    try {
      await onDeletePackingItem(packingItemId);
      setFeedback(null);
    } catch (error) {
      setFeedback({
        kind: "error",
        message:
          error instanceof Error && error.message.trim().length > 0
            ? error.message
            : t("tripPrep.error"),
      });
    } finally {
      setBusyPackingItemId(null);
    }
  };

  const handleSaveReservationMemo = async () => {
    setIsSavingReservationMemo(true);

    try {
      await onSaveReservationMemo(reservationMemoDraft);
      setFeedback({
        kind: "success",
        message: t("tripPrep.reservation.saved"),
      });
    } catch (error) {
      setFeedback({
        kind: "error",
        message:
          error instanceof Error && error.message.trim().length > 0
            ? error.message
            : t("tripPrep.error"),
      });
    } finally {
      setIsSavingReservationMemo(false);
    }
  };

  return (
    <div className="space-y-5">
      {feedback ? (
        <FeedbackBanner
          tone={feedback.kind === "success" ? "success" : "error"}
          message={feedback.message}
        />
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <section className="rounded-[24px] border border-line bg-white/70 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-base font-semibold text-foreground">
                {t("tripPrep.packing.title")}
              </p>
              <p className="mt-2 text-sm leading-7 text-muted">
                {t("tripPrep.packing.description")}
              </p>
            </div>
            <span className="status-pill" data-tone="accent">
              {t("tripPrep.packing.progress", {
                checked: completedPackingCount,
                total: trip.packingItems.length,
              })}
            </span>
          </div>

          <form
            onSubmit={handleAddPackingItem}
            className="mt-4 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={packingInput}
              onChange={(event) => {
                setPackingInput(event.target.value);
              }}
              placeholder={t("tripPrep.packing.input")}
              className="form-control"
            />
            <button
              type="submit"
              disabled={isSubmittingItem}
              className="btn btn-primary sm:self-start"
            >
              {isSubmittingItem
                ? t("tripPrep.packing.adding")
                : t("tripPrep.packing.add")}
            </button>
          </form>

          <div className="mt-4 space-y-3">
            {trip.packingItems.length === 0 ? (
              <div className="rounded-[18px] border border-dashed border-line bg-background/60 px-4 py-4 text-sm leading-7 text-muted">
                {t("tripPrep.packing.empty")}
              </div>
            ) : (
              trip.packingItems.map((item) => {
                const isBusy = busyPackingItemId === item.id;

                return (
                  <div
                    key={item.id}
                    className="subtle-card flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <label className="flex min-w-0 flex-1 items-center gap-3 text-sm font-medium text-foreground">
                      <input
                        type="checkbox"
                        checked={item.checked}
                        disabled={isBusy}
                        onChange={(event) => {
                          void handleTogglePackingItem(item, event.target.checked);
                        }}
                        className="h-4 w-4 rounded border-line text-accent focus:ring-accent"
                      />
                      <span
                        className={
                          item.checked ? "line-through text-muted" : undefined
                        }
                      >
                        {item.label}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        void handleDeletePackingItem(item.id);
                      }}
                      disabled={isBusy}
                      className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                      {t("tripPrep.packing.remove")}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="rounded-[24px] border border-line bg-white/70 p-5">
          <p className="text-base font-semibold text-foreground">
            {t("tripPrep.reservation.title")}
          </p>
          <p className="mt-2 text-sm leading-7 text-muted">
            {t("tripPrep.reservation.description")}
          </p>

          <textarea
            value={reservationMemoDraft}
            onChange={(event) => {
              setReservationMemoDraft(event.target.value);
            }}
            rows={10}
            placeholder={t("tripPrep.reservation.placeholder")}
            className="form-control mt-4 min-h-[220px] py-3"
          />

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => {
                void handleSaveReservationMemo();
              }}
              disabled={isSavingReservationMemo}
              className="btn btn-primary"
            >
              {isSavingReservationMemo
                ? t("tripPrep.reservation.saving")
                : t("tripPrep.reservation.save")}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

"use client";

import { startTransition, useCallback, useEffect, useState } from "react";
import { useI18n } from "@/components/i18n/locale-provider";
import { EmptyState } from "@/components/common/empty-state";
import { FeedbackBanner } from "@/components/common/feedback-banner";
import {
  createTrip,
  deleteTrip,
  getAllTrips,
  getSpotCountByTripId,
  isAppDatabaseError,
} from "@/lib/db";
import type { CreateTripInput, Trip } from "@/types";
import { TripCard } from "./trip-card";
import { TripForm, type TripFormErrors, type TripFormValues } from "./trip-form";

type TripListItem = Trip & {
  spotCount: number;
};

type LoadState = "loading" | "ready" | "error";

const EMPTY_TRIP_FORM_VALUES: TripFormValues = {
  title: "",
  destination: "",
  startDate: "",
  endDate: "",
};

function getErrorMessage(error: unknown, fallbackMessage: string): string {
  if (isAppDatabaseError(error)) {
    return error.message;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallbackMessage;
}

function buildCreateTripInput(values: TripFormValues): CreateTripInput {
  return {
    title: values.title.trim(),
    destination: values.destination.trim(),
    startDate: values.startDate || null,
    endDate: values.endDate || null,
  };
}

function hasTripFormErrors(errors: TripFormErrors): boolean {
  return Object.values(errors).some((value) => typeof value === "string");
}

async function loadTripListItems(): Promise<TripListItem[]> {
  const trips = await getAllTrips();

  const tripItems = await Promise.all(
    trips.map(async (trip) => {
      const spotCount = await getSpotCountByTripId(trip.id);

      return {
        ...trip,
        spotCount,
      };
    }),
  );

  return tripItems;
}

function LoadingCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2].map((index) => (
        <div key={index} className="panel-card px-5 py-5 sm:px-6 sm:py-6">
          <div className="flex gap-2">
            <div className="h-7 w-24 rounded-full bg-background" />
            <div className="h-7 w-32 rounded-full bg-background" />
          </div>
          <div className="mt-4 h-7 w-2/3 rounded-full bg-background" />
          <div className="mt-3 h-4 w-1/2 rounded-full bg-background" />
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="stat-card px-4 py-4">
                <div className="h-3 w-12 rounded-full bg-white/85" />
                <div className="mt-3 h-4 w-16 rounded-full bg-white/85" />
              </div>
            ))}
          </div>
          <div className="mt-6 flex gap-3">
            <div className="h-11 flex-1 rounded-full bg-background" />
            <div className="h-11 w-28 rounded-full bg-background" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TripManagerSection() {
  const { t } = useI18n();
  const [trips, setTrips] = useState<TripListItem[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [listErrorMessage, setListErrorMessage] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<TripFormValues>(
    EMPTY_TRIP_FORM_VALUES,
  );
  const [formErrors, setFormErrors] = useState<TripFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingTripId, setDeletingTripId] = useState<string | null>(null);

  const validateTripForm = useCallback(
    (values: TripFormValues): TripFormErrors => {
      const errors: TripFormErrors = {};

      if (values.title.trim().length === 0) {
        errors.title = t("tripManager.validation.titleRequired");
      }

      if (
        values.startDate.length > 0 &&
        values.endDate.length > 0 &&
        values.startDate > values.endDate
      ) {
        errors.dateRange = t("tripManager.validation.dateRange");
      }

      return errors;
    },
    [t],
  );

  const refreshTrips = useCallback(
    async (showLoading: boolean) => {
      if (showLoading) {
        setLoadState("loading");
      }

      try {
        const nextTrips = await loadTripListItems();

        startTransition(() => {
          setTrips(nextTrips);
          setListErrorMessage(null);
          setLoadState("ready");
        });
      } catch (error) {
        startTransition(() => {
          setListErrorMessage(
            getErrorMessage(error, t("tripManager.error.load")),
          );
          setLoadState("error");
        });
      }
    },
    [t],
  );

  useEffect(() => {
    void refreshTrips(true);
  }, [refreshTrips]);

  const handleFieldChange = (field: keyof TripFormValues, value: string) => {
    setFormValues((currentValues) => ({
      ...currentValues,
      [field]: value,
    }));

    setFormErrors((currentErrors) => ({
      ...currentErrors,
      title: field === "title" ? undefined : currentErrors.title,
      submit: undefined,
      ...(field === "startDate" || field === "endDate"
        ? { dateRange: undefined }
        : {}),
    }));
  };

  const handleCreateTrip = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validateTripForm(formValues);
    setFormErrors(nextErrors);

    if (hasTripFormErrors(nextErrors)) {
      return;
    }

    setIsSubmitting(true);

    try {
      await createTrip(buildCreateTripInput(formValues));
      setFormValues(EMPTY_TRIP_FORM_VALUES);
      setFormErrors({});
      await refreshTrips(false);
    } catch (error) {
      setFormErrors((currentErrors) => ({
        ...currentErrors,
        submit: getErrorMessage(error, t("tripManager.error.save")),
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTrip = async (trip: Trip) => {
    const isConfirmed = window.confirm(
      t("tripManager.confirm.delete", { title: trip.title }),
    );

    if (!isConfirmed) {
      return;
    }

    setDeletingTripId(trip.id);

    try {
      await deleteTrip(trip.id);
      await refreshTrips(false);
    } catch (error) {
      setListErrorMessage(
        getErrorMessage(error, t("tripManager.error.delete")),
      );
    } finally {
      setDeletingTripId(null);
    }
  };

  return (
    <div className="space-y-8">
      <TripForm
        values={formValues}
        errors={formErrors}
        isSubmitting={isSubmitting}
        onChange={handleFieldChange}
        onSubmit={handleCreateTrip}
      />

      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="section-eyebrow">{t("tripManager.eyebrow")}</p>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {t("tripManager.title")}
            </h2>
            <p className="max-w-3xl text-sm leading-7 text-muted sm:text-base">
              {t("tripManager.description")}
            </p>
          </div>

          <div className="status-pill self-start sm:self-auto" data-tone="neutral">
            {trips.length} {t("tripManager.countSuffix")}
          </div>
        </div>

        {listErrorMessage && trips.length > 0 ? (
          <FeedbackBanner
            tone="error"
            title={t("tripManager.listRefreshFailedTitle")}
            message={listErrorMessage}
          />
        ) : null}

        {loadState === "loading" && trips.length === 0 ? <LoadingCards /> : null}

        {loadState === "error" && trips.length === 0 ? (
          <FeedbackBanner
            tone="error"
            title={t("tripManager.loadFailedTitle")}
            message={listErrorMessage ?? t("tripManager.loadFailedMessage")}
            action={
              <button
                type="button"
                onClick={() => {
                  void refreshTrips(true);
                }}
                className="btn btn-secondary"
              >
                {t("tripManager.retry")}
              </button>
            }
          />
        ) : null}

        {loadState !== "loading" &&
        loadState !== "error" &&
        trips.length === 0 ? (
          <EmptyState
            title={t("tripManager.emptyTitle")}
            description={t("tripManager.emptyDescription")}
            actionHref="#new-trip-form"
            actionLabel={t("tripManager.emptyAction")}
          />
        ) : null}

        {trips.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {trips.map((trip) => (
              <TripCard
                key={trip.id}
                trip={trip}
                spotCount={trip.spotCount}
                isDeleting={deletingTripId === trip.id}
                onDelete={handleDeleteTrip}
              />
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}

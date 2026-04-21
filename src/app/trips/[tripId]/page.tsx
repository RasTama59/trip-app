import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page-container";
import { TripDetailSection } from "@/components/trips/trip-detail-section";

export const metadata: Metadata = {
  title: "Trip Details",
  description: "Trip details for Trip Note.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function TripDetailPage(
  props: PageProps<"/trips/[tripId]">,
) {
  const { tripId } = await props.params;

  return (
    <main className="pb-16 sm:pb-20">
      <PageContainer className="py-6 sm:py-8 lg:py-10">
        <TripDetailSection tripId={tripId} />
      </PageContainer>
    </main>
  );
}

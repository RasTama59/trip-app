import type { Metadata } from "next";
import { PlansPageContent } from "@/components/pages/plans-page-content";

export const metadata: Metadata = {
  title: "Trip Plans",
  description:
    "Browse saved trip plans and jump back into editing or exporting your itinerary.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PlansPage() {
  return <PlansPageContent />;
}

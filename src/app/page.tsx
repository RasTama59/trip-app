import type { Metadata } from "next";
import { HomePageContent } from "@/components/pages/home-page-content";
import { SITE_DESCRIPTION } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Travel Planner",
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return <HomePageContent />;
}

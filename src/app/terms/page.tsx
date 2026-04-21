import type { Metadata } from "next";
import { TermsPageContent } from "@/components/pages/terms-page-content";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms of use for the Trip Canvas travel planner website.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return <TermsPageContent />;
}

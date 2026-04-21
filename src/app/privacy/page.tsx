import type { Metadata } from "next";
import { PrivacyPageContent } from "@/components/pages/privacy-page-content";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy information for Trip Canvas, including local browser storage and optional analytics or ad configuration.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return <PrivacyPageContent />;
}

import type { Metadata } from "next";
import { SiteScripts } from "@/components/analytics/site-scripts";
import { LocaleProvider } from "@/components/i18n/locale-provider";
import { AppFooter } from "@/components/layout/app-footer";
import { AppHeader } from "@/components/layout/app-header";
import {
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_TITLE,
  getAdSenseClientId,
  getGoogleSiteVerification,
  getMetadataBase,
} from "@/lib/site-config";
import "./globals.css";

const googleVerification = getGoogleSiteVerification();
const adsenseClientId = getAdSenseClientId();

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [...SITE_KEYWORDS],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: SITE_NAME,
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  verification: googleVerification
    ? {
        google: googleVerification,
      }
    : undefined,
  other: adsenseClientId
    ? {
        "google-adsense-account": adsenseClientId,
      }
    : undefined,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-background text-foreground antialiased">
        <LocaleProvider>
          <div className="min-h-screen">
            <AppHeader />
            <div className="min-h-[calc(100vh-73px)]">{children}</div>
            <AppFooter />
          </div>
        </LocaleProvider>
        <SiteScripts />
      </body>
    </html>
  );
}

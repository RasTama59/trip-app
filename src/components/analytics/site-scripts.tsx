import Script from "next/script";
import {
  getAdSenseClientId,
  getGoogleAnalyticsMeasurementId,
} from "@/lib/site-config";

export function SiteScripts() {
  const measurementId = getGoogleAnalyticsMeasurementId();
  const adsenseClientId = getAdSenseClientId();

  if (!measurementId && !adsenseClientId) {
    return null;
  }

  return (
    <>
      {measurementId ? (
        <>
          <Script
            id="google-analytics-src"
            src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){window.dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${measurementId}', {
                anonymize_ip: true
              });
            `}
          </Script>
        </>
      ) : null}

      {adsenseClientId ? (
        <Script
          id="google-adsense"
          async
          strategy="afterInteractive"
          crossOrigin="anonymous"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
        />
      ) : null}
    </>
  );
}

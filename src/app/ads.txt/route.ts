import { getAdSenseClientId, getAdSensePublisherId } from "@/lib/site-config";

function getAdsTxtContent(): string | undefined {
  const explicitLine = process.env.ADSENSE_ADS_TXT_LINE?.trim();

  if (explicitLine) {
    return explicitLine;
  }

  const publisherId = getAdSensePublisherId(getAdSenseClientId());

  if (!publisherId) {
    return undefined;
  }

  return `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0`;
}

export function GET() {
  const content = getAdsTxtContent();

  if (!content) {
    return new Response("ads.txt is not configured.", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  }

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

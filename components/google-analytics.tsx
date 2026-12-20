"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPageViewTracker } from "@/lib/page-views";

export function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  const pathname = usePathname();
  const [trackPage] = useState(createPageViewTracker);

  useEffect(() => {
    trackPage(window, measurementId, pathname);
  }, [measurementId, pathname, trackPage]);

  if (!measurementId) return null;
  return (
    <Script
      src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`}
      strategy="afterInteractive"
    />
  );
}

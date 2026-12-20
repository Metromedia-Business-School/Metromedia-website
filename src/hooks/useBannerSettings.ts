import { useEffect, useState } from "react";
import { cachedFetch } from "@/lib/cache";
import {
  getBannerSettings,
  type BannerSettings,
} from "@/services/banner.service";

const FALLBACK_BANNER: BannerSettings = {
  id: "main",
  enabled: true,
  text: "Admissions For January 2026 Cohort Is Ongoing. Apply Now!",
  apply_url: "https://mmbs.com.ng/contact",
  request_fees_url: "https://mmbs.com.ng/contact",
  admissions_url: "https://mmbs.com.ng/contact",
};

function readSyncCachedBanner(): BannerSettings | null {
  try {
    const raw = localStorage.getItem("mmbs_cache_site_banner");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data?: BannerSettings; expiresAt?: number };
    if (parsed.data && typeof parsed.expiresAt === "number" && Date.now() < parsed.expiresAt) {
      return parsed.data;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export function useBannerSettings(): BannerSettings {
  const [settings, setSettings] = useState<BannerSettings>(
    () => readSyncCachedBanner() ?? FALLBACK_BANNER
  );

  useEffect(() => {
    cachedFetch("site_banner", getBannerSettings, FALLBACK_BANNER, 15_000).then(
      setSettings
    );
  }, []);

  return settings;
}

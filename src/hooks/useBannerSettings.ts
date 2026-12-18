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

export function useBannerSettings(): BannerSettings {
  const [settings, setSettings] = useState<BannerSettings>(FALLBACK_BANNER);

  useEffect(() => {
    cachedFetch("site_banner", getBannerSettings, FALLBACK_BANNER, 15_000).then(
      setSettings
    );
  }, []);

  return settings;
}

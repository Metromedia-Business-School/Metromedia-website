import { useEffect, useState } from "react";
import {
  getBannerSettings,
  saveBannerSettings,
} from "@/services/banner.service";

export function BannerManager() {
  const [enabled, setEnabled] = useState(true);
  const [text, setText] = useState(
    "Admissions For January 2026 Cohort Is Ongoing. Apply Now!"
  );
  const [applyUrl, setApplyUrl] = useState("https://mmbs.com.ng/contact");
  const [requestFeesUrl, setRequestFeesUrl] = useState("https://mmbs.com.ng/contact");
  const [admissionsUrl, setAdmissionsUrl] = useState("https://mmbs.com.ng/contact");
  const [bannerStatus, setBannerStatus] = useState("");
  const [applyStatus, setApplyStatus] = useState("");

  useEffect(() => {
    getBannerSettings().then((data) => {
      setEnabled(data.enabled);
      setText(data.text);
      setApplyUrl(data.apply_url || "https://mmbs.com.ng/contact");
      setRequestFeesUrl(data.request_fees_url || "https://mmbs.com.ng/contact");
      setAdmissionsUrl(data.admissions_url || "https://mmbs.com.ng/contact");
    });
  }, []);

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setBannerStatus("Saving...");
    try {
      await saveBannerSettings({
        enabled,
        text,
        apply_url: applyUrl,
        request_fees_url: requestFeesUrl,
        admissions_url: admissionsUrl,
      });
      setBannerStatus("Banner settings saved.");
    } catch (err) {
      setBannerStatus(err instanceof Error ? err.message : "Save failed");
    }
  };

  const handleSaveApplyUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyStatus("Saving...");
    try {
      await saveBannerSettings({
        enabled,
        text,
        apply_url: applyUrl,
        request_fees_url: requestFeesUrl,
        admissions_url: admissionsUrl,
      });
      setApplyStatus("Action links saved.");
    } catch (err) {
      setApplyStatus(err instanceof Error ? err.message : "Save failed");
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Announcement Banner Card */}
      <section className="space-y-5 rounded-lg border bg-card p-6">
        <div>
          <h2 className="text-xl font-semibold">Announcement Banner</h2>
          <p className="text-sm text-muted-foreground">
            Toggle the top announcement banner on or off and edit its message.
          </p>
        </div>

        <form onSubmit={handleSaveBanner} className="space-y-4">
          <label className="flex items-center gap-3 text-sm font-medium">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="h-4 w-4"
            />
            <span>Show announcement banner on website</span>
          </label>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Banner Text
            </label>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="mt-1.5 w-full rounded-md border px-3 py-2 text-sm"
              required
            />
          </div>

          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Save Banner
          </button>
        </form>

        {bannerStatus && (
          <p className="text-sm text-muted-foreground">{bannerStatus}</p>
        )}
      </section>

      {/* 2. Separate Apply Now Link Card */}
      <section className="space-y-5 rounded-lg border bg-card p-6">
        <div>
          <h2 className="text-xl font-semibold">Apply Now Link</h2>
          <p className="text-sm text-muted-foreground">
            Set the destination URL for Apply Now buttons across the website.
          </p>
        </div>

        <form onSubmit={handleSaveApplyUrl} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Apply Now / Get Started URL
            </label>
            <input
              type="url"
              value={applyUrl}
              onChange={(e) => setApplyUrl(e.target.value)}
              placeholder="https://mmbs.com.ng/contact"
              className="mt-1.5 w-full rounded-md border px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Request Fees URL (e.g. WhatsApp link)
            </label>
            <input
              type="url"
              value={requestFeesUrl}
              onChange={(e) => setRequestFeesUrl(e.target.value)}
              placeholder="https://wa.me/234..."
              className="mt-1.5 w-full rounded-md border px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Speak to Admissions Team URL (e.g. WhatsApp link)
            </label>
            <input
              type="url"
              value={admissionsUrl}
              onChange={(e) => setAdmissionsUrl(e.target.value)}
              placeholder="https://wa.me/234..."
              className="mt-1.5 w-full rounded-md border px-3 py-2 text-sm"
              required
            />
          </div>

          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Save Apply Link
          </button>
        </form>

        {applyStatus && (
          <p className="text-sm text-muted-foreground">{applyStatus}</p>
        )}
      </section>
    </div>
  );
}

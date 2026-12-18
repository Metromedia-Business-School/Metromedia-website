import { useEffect, useState } from "react";
import { invalidateCache } from "@/lib/cache";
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
  const [feesStatus, setFeesStatus] = useState("");
  const [admissionsStatus, setAdmissionsStatus] = useState("");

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
      invalidateCache("site_banner");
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
      invalidateCache("site_banner");
      setApplyStatus("Apply Now link saved.");
    } catch (err) {
      setApplyStatus(err instanceof Error ? err.message : "Save failed");
    }
  };

  const handleSaveFeesUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeesStatus("Saving...");
    try {
      await saveBannerSettings({
        enabled,
        text,
        apply_url: applyUrl,
        request_fees_url: requestFeesUrl,
        admissions_url: admissionsUrl,
      });
      invalidateCache("site_banner");
      setFeesStatus("Request Fees link saved.");
    } catch (err) {
      setFeesStatus(err instanceof Error ? err.message : "Save failed");
    }
  };

  const handleSaveAdmissionsUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdmissionsStatus("Saving...");
    try {
      await saveBannerSettings({
        enabled,
        text,
        apply_url: applyUrl,
        request_fees_url: requestFeesUrl,
        admissions_url: admissionsUrl,
      });
      invalidateCache("site_banner");
      setAdmissionsStatus("Admissions Team link saved.");
    } catch (err) {
      setAdmissionsStatus(err instanceof Error ? err.message : "Save failed");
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
          <h2 className="text-xl font-semibold">Apply Now / Get Started Link</h2>
          <p className="text-sm text-muted-foreground">
            Set the destination URL for Apply Now and Get Started buttons.
          </p>
        </div>

        <form onSubmit={handleSaveApplyUrl} className="space-y-4">
          <input
            type="url"
            value={applyUrl}
            onChange={(e) => setApplyUrl(e.target.value)}
            placeholder="https://mmbs.com.ng/contact"
            className="w-full rounded-md border px-3 py-2 text-sm"
            required
          />
          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Save Apply Link
          </button>
        </form>

        {applyStatus && <p className="text-sm text-muted-foreground">{applyStatus}</p>}
      </section>

      {/* 3. Separate Request Fees Link Card */}
      <section className="space-y-5 rounded-lg border bg-card p-6">
        <div>
          <h2 className="text-xl font-semibold">Request Fees Link</h2>
          <p className="text-sm text-muted-foreground">
            Set the destination URL (e.g. WhatsApp link) for Request Fees.
          </p>
        </div>

        <form onSubmit={handleSaveFeesUrl} className="space-y-4">
          <input
            type="url"
            value={requestFeesUrl}
            onChange={(e) => setRequestFeesUrl(e.target.value)}
            placeholder="https://wa.me/234..."
            className="w-full rounded-md border px-3 py-2 text-sm"
            required
          />
          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Save Request Fees Link
          </button>
        </form>

        {feesStatus && <p className="text-sm text-muted-foreground">{feesStatus}</p>}
      </section>

      {/* 4. Separate Speak to Admissions Team Link Card */}
      <section className="space-y-5 rounded-lg border bg-card p-6">
        <div>
          <h2 className="text-xl font-semibold">Speak to Admissions Team Link</h2>
          <p className="text-sm text-muted-foreground">
            Set the destination URL (e.g. WhatsApp link) for Speak to Admissions Team.
          </p>
        </div>

        <form onSubmit={handleSaveAdmissionsUrl} className="space-y-4">
          <input
            type="url"
            value={admissionsUrl}
            onChange={(e) => setAdmissionsUrl(e.target.value)}
            placeholder="https://wa.me/234..."
            className="w-full rounded-md border px-3 py-2 text-sm"
            required
          />
          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Save Admissions Link
          </button>
        </form>

        {admissionsStatus && (
          <p className="text-sm text-muted-foreground">{admissionsStatus}</p>
        )}
      </section>
    </div>
  );
}

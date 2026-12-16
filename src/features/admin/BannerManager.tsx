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
  const [status, setStatus] = useState("");

  useEffect(() => {
    getBannerSettings().then((data) => {
      setEnabled(data.enabled);
      setText(data.text);
      setApplyUrl(data.apply_url || "https://mmbs.com.ng/contact");
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("Saving...");
    try {
      await saveBannerSettings({ enabled, text, apply_url: applyUrl });
      setStatus("Banner & Apply Now link saved.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Save failed");
    }
  };

  return (
    <section className="space-y-6 rounded-lg border bg-card p-6">
      <div>
        <h2 className="text-xl font-semibold">Announcement Banner</h2>
        <p className="text-sm text-muted-foreground">
          Toggle the top announcement banner on or off and edit its message.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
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

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Apply Now Link URL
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

        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Save Banner
        </button>
      </form>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}
    </section>
  );
}

import { useEffect, useState } from "react";
import { Check, ExternalLink, Link2, Megaphone } from "lucide-react";
import { toast } from "sonner";
import { invalidateCache } from "@/lib/cache";
import {
  getBannerSettings,
  saveBannerSettings,
} from "@/services/banner.service";

type SaveTarget = "banner" | "apply" | "fees" | "admissions";

export function BannerManager() {
  const [enabled, setEnabled] = useState(true);
  const [text, setText] = useState(
    "Admissions For January 2026 Cohort Is Ongoing. Apply Now!"
  );
  const [applyUrl, setApplyUrl] = useState("https://mmbs.com.ng/contact");
  const [requestFeesUrl, setRequestFeesUrl] = useState("https://mmbs.com.ng/contact");
  const [admissionsUrl, setAdmissionsUrl] = useState("https://mmbs.com.ng/contact");
  const [savingTarget, setSavingTarget] = useState<SaveTarget | null>(null);
  const [savedTarget, setSavedTarget] = useState<SaveTarget | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    getBannerSettings().then((data) => {
      setEnabled(data.enabled);
      setText(data.text);
      setApplyUrl(data.apply_url || "https://mmbs.com.ng/contact");
      setRequestFeesUrl(data.request_fees_url || "https://mmbs.com.ng/contact");
      setAdmissionsUrl(data.admissions_url || "https://mmbs.com.ng/contact");
    });
  }, []);

  const persist = async (target: SaveTarget, nextEnabled = enabled) => {
    setSavingTarget(target);
    setSavedTarget(null);
    setErrorMsg("");
    try {
      await saveBannerSettings({
        enabled: nextEnabled,
        text,
        apply_url: applyUrl,
        request_fees_url: requestFeesUrl,
        admissions_url: admissionsUrl,
      });
      invalidateCache("site_banner");
      setSavedTarget(target);
      const label =
        target === "banner"
          ? `Banner updated (${nextEnabled ? "Live" : "Hidden"}).`
          : target === "apply"
            ? "Apply Now / Get Started URL saved."
            : target === "fees"
              ? "Request Fees URL saved."
              : "Speak to Admissions URL saved.";
      toast.success(label);
      window.setTimeout(() => {
        setSavedTarget((curr) => (curr === target ? null : curr));
      }, 2500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Save failed";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSavingTarget(null);
    }
  };

  const linkRows: {
    id: Exclude<SaveTarget, "banner">;
    label: string;
    hint: string;
    value: string;
    onChange: (val: string) => void;
    placeholder: string;
  }[] = [
    {
      id: "apply",
      label: "Apply Now / Get Started URL",
      hint: "Used on Hero Get Started, Header Apply Now, and Programme Apply buttons.",
      value: applyUrl,
      onChange: setApplyUrl,
      placeholder: "https://mmbs.com.ng/contact",
    },
    {
      id: "fees",
      label: "Request Fees URL",
      hint: "Destination for Request Fees CTA (e.g. WhatsApp or fee inquiry form).",
      value: requestFeesUrl,
      onChange: setRequestFeesUrl,
      placeholder: "https://wa.me/234...",
    },
    {
      id: "admissions",
      label: "Speak to Admissions Team URL",
      hint: "Destination for Speak to Admissions Team CTA on Programmes page.",
      value: admissionsUrl,
      onChange: setAdmissionsUrl,
      placeholder: "https://wa.me/234...",
    },
  ];

  return (
    <section className="space-y-6">
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-4 border-b bg-background px-4 pt-6 pb-4 sm:-mx-8 sm:px-8">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Banner &amp; Action Links</h2>
          <p className="text-sm text-muted-foreground">
            Control the sitewide announcement bar and programme enrolment destinations.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
            enabled
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-muted text-muted-foreground border"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${enabled ? "bg-emerald-500" : "bg-slate-400"}`}
          />
          {enabled ? "Banner Live" : "Banner Hidden"}
        </span>
      </div>

      {errorMsg && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Announcement Banner */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            persist("banner");
          }}
          className="rounded-lg border bg-card p-5 space-y-4 lg:col-span-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Megaphone size={16} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">Announcement Banner</h3>
                <p className="text-xs text-muted-foreground">Top bar above navigation</p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              onClick={() => {
                const next = !enabled;
                setEnabled(next);
                void persist("banner", next);
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors ${
                enabled ? "bg-primary" : "bg-slate-300"
              }`}
              title={enabled ? "Turn banner off" : "Turn banner on"}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  enabled ? "translate-x-5" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* Live compact preview */}
          <div className="rounded-md border bg-muted/30 p-2.5">
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Live Preview
            </div>
            {enabled ? (
              <div className="truncate rounded bg-primary px-3 py-1.5 text-center text-xs font-medium text-primary-foreground">
                {text || "Your announcement text appears here"}
              </div>
            ) : (
              <div className="rounded border border-dashed px-3 py-1.5 text-center text-xs text-muted-foreground">
                Banner hidden on live website
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Banner Text
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm leading-snug"
              required
            />
          </div>

          <div className="flex items-center justify-between border-t pt-3">
            <span className="text-xs text-emerald-600 font-medium">
              {savedTarget === "banner" && (
                <span className="inline-flex items-center gap-1">
                  <Check size={13} /> Saved
                </span>
              )}
            </span>
            <button
              type="submit"
              disabled={savingTarget === "banner"}
              className="rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground disabled:opacity-60"
            >
              {savingTarget === "banner" ? "Saving..." : "Save Banner"}
            </button>
          </div>
        </form>

        {/* Right Column: Action Links */}
        <div className="rounded-lg border bg-card p-5 space-y-4 lg:col-span-7">
          <div className="flex items-center gap-2.5 border-b pb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Link2 size={16} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">Website CTA Destinations</h3>
              <p className="text-xs text-muted-foreground">
                Save each button destination independently.
              </p>
            </div>
          </div>

          <div className="divide-y">
            {linkRows.map((row) => (
              <form
                key={row.id}
                onSubmit={(e) => {
                  e.preventDefault();
                  persist(row.id);
                }}
                className="py-3.5 first:pt-1 last:pb-1 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-foreground">{row.label}</label>
                  {savedTarget === row.id ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                      <Check size={12} /> Saved
                    </span>
                  ) : (
                    row.value && (
                      <a
                        href={row.value}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary"
                      >
                        <span>Test link</span>
                        <ExternalLink size={10} />
                      </a>
                    )
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={row.value}
                    onChange={(e) => row.onChange(e.target.value)}
                    placeholder={row.placeholder}
                    className="min-w-0 flex-1 rounded-md border bg-background px-3 py-1.5 text-sm"
                    required
                  />
                  <button
                    type="submit"
                    disabled={savingTarget === row.id}
                    className="shrink-0 rounded-md bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-95 disabled:opacity-60"
                  >
                    {savingTarget === row.id ? "Saving..." : "Save"}
                  </button>
                </div>
                <p className="text-[11px] text-muted-foreground">{row.hint}</p>
              </form>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

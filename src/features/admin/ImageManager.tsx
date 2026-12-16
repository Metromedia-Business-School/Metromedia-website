import { useEffect, useState } from "react";
import {
  listSiteImages,
  uploadAndSaveSiteImage,
  type SiteImageRecord,
} from "@/services/images.service";

const DEFAULT_SLOTS = ["hero-bg", "about-image", "aboutmmbs-image", "cta-bg"];

export function ImageManager() {
  const [images, setImages] = useState<SiteImageRecord[]>([]);
  const [slot, setSlot] = useState(DEFAULT_SLOTS[0]);
  const [alt, setAlt] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string>("");

  const refresh = async () => {
    try {
      setImages(await listSiteImages());
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to load images");
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setStatus("Uploading...");
    try {
      await uploadAndSaveSiteImage(slot, file, alt || slot);
      setFile(null);
      setAlt("");
      setStatus("Image updated.");
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed");
    }
  };

  return (
    <section className="space-y-6 rounded-lg border bg-white p-6">
      <div>
        <h2 className="text-xl font-semibold">Site Images</h2>
        <p className="text-sm text-muted-foreground">
          Upload or replace images stored in Supabase Storage.
        </p>
      </div>

      <form onSubmit={handleUpload} className="grid gap-4 sm:grid-cols-3">
        <select
          value={slot}
          onChange={(e) => setSlot(e.target.value)}
          className="rounded-md border px-3 py-2 text-sm"
        >
          {DEFAULT_SLOTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          placeholder="Alt description"
          className="rounded-md border px-3 py-2 text-sm"
        />

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="text-sm"
        />

        <button
          type="submit"
          disabled={!file}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 sm:col-span-3 sm:w-fit"
        >
          Upload &amp; Save
        </button>
      </form>

      {status && <p className="text-sm text-slate-600">{status}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        {images.map((img) => (
          <div key={img.id} className="rounded-md border p-3">
            <div className="text-xs font-semibold uppercase text-slate-500">
              {img.slot}
            </div>
            <img
              src={img.url}
              alt={img.alt}
              className="mt-2 h-36 w-full rounded object-cover"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

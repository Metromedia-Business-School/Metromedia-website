import { useState } from "react";
import { isSupabaseConfigured } from "@/lib/supabase";
import { ImageManager } from "./ImageManager";
import { NewsManager } from "./NewsManager";

export function AdminDashboard() {
  const [tab, setTab] = useState<"images" | "news">("images");

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">MMBS Admin Dashboard</h1>
          <p className="text-sm text-slate-600">
            Manage site images and news articles.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("images")}
            className={`rounded-md px-4 py-2 text-sm font-medium ${
              tab === "images"
                ? "bg-slate-900 text-white"
                : "border bg-white text-slate-700"
            }`}
          >
            Images
          </button>
          <button
            type="button"
            onClick={() => setTab("news")}
            className={`rounded-md px-4 py-2 text-sm font-medium ${
              tab === "news"
                ? "bg-slate-900 text-white"
                : "border bg-white text-slate-700"
            }`}
          >
            News
          </button>
        </div>
      </header>

      {!isSupabaseConfigured && (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Supabase is not configured yet. Add <code>VITE_SUPABASE_URL</code> and{" "}
          <code>VITE_SUPABASE_ANON_KEY</code> to your <code>.env</code> file (and
          Cloudflare Pages environment variables).
        </div>
      )}

      {tab === "images" ? <ImageManager /> : <NewsManager />}
    </div>
  );
}

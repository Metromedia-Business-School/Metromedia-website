import { useEffect, useState } from "react";
import {
  createNewsArticle,
  deleteNewsArticle,
  listNewsArticles,
  type NewsArticleRecord,
} from "@/services/news.service";

export function NewsManager() {
  const [articles, setArticles] = useState<NewsArticleRecord[]>([]);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("");

  const refresh = async () => {
    try {
      setArticles(await listNewsArticles());
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to load news");
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    setStatus("Publishing...");
    try {
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      await createNewsArticle({ title, slug, summary, content });
      setTitle("");
      setSummary("");
      setContent("");
      setStatus("News published.");
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Publish failed");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNewsArticle(id);
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <section className="space-y-6 rounded-lg border bg-white p-6">
      <div>
        <h2 className="text-xl font-semibold">News Manager</h2>
        <p className="text-sm text-muted-foreground">
          Publish and manage news articles in Supabase.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Article title"
          className="w-full rounded-md border px-3 py-2 text-sm"
          required
        />
        <input
          type="text"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Short summary"
          className="w-full rounded-md border px-3 py-2 text-sm"
          required
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Full article content"
          rows={4}
          className="w-full rounded-md border px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Publish News
        </button>
      </form>

      {status && <p className="text-sm text-slate-600">{status}</p>}

      <ul className="divide-y">
        {articles.map((item) => (
          <li key={item.id} className="flex items-center justify-between py-3">
            <div>
              <div className="font-medium">{item.title}</div>
              <div className="text-xs text-slate-500">{item.summary}</div>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(item.id)}
              className="text-xs font-medium text-red-600 hover:underline"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

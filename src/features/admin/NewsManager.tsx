import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, Bold, Italic, Underline, List, Heading2, Upload, Link2 } from "lucide-react";
import { invalidateCache } from "@/lib/cache";
import {
  createNewsArticle,
  deleteNewsArticle,
  listNewsArticles,
  type NewsArticleRecord,
} from "@/services/news.service";

export function NewsManager() {
  const [articles, setArticles] = useState<NewsArticleRecord[]>([]);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [headerImage, setHeaderImage] = useState("");
  const [thumbnailImage, setThumbnailImage] = useState("");
  const [insideImages, setInsideImages] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const editorRef = useRef<HTMLDivElement | null>(null);

  const handleImagePick = (
    file: File | null,
    onDone: (previewUrl: string) => void
  ) => {
    if (!file) return;
    onDone(URL.createObjectURL(file));
  };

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

  const execFormat = (cmd: string, value?: string) => {
    document.execCommand(cmd, false, value);
    editorRef.current?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    setStatus("Publishing...");
    try {
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const content = editorRef.current?.innerHTML || "";
      await createNewsArticle({
        title,
        slug,
        summary,
        content,
        image_url: headerImage || thumbnailImage || undefined,
      });
      setTitle("");
      setSummary("");
      setHeaderImage("");
      setThumbnailImage("");
      setInsideImages([]);
      if (editorRef.current) editorRef.current.innerHTML = "";
      invalidateCache("news_articles");
      setCreating(false);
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

  if (creating) {
    return (
      <section className="space-y-6 rounded-lg border bg-card p-6">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between gap-4 border-b pb-4">
          <div className="flex items-center gap-2 text-sm">
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="font-medium text-muted-foreground hover:text-foreground"
            >
              News
            </button>
            <span className="text-muted-foreground">›</span>
            <span className="font-semibold">Create Article</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="rounded-md border px-3 py-1.5 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => setStatus("Draft saved locally.")}
              className="rounded-md border px-3 py-1.5 text-xs font-medium"
            >
              Save Draft
            </button>
            <button
              type="submit"
              form="news-editor-form"
              className="rounded-md bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground"
            >
              Publish
            </button>
          </div>
        </div>

        <form id="news-editor-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Article title"
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground">
                Summary
              </label>
              <input
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Short summary"
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                required
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground">
                Header Image (16:9 · Shown inside article)
              </label>
              <label className="mt-1.5 flex aspect-[16/9] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-border bg-muted/20 hover:bg-muted/40">
                {headerImage ? (
                  <img
                    src={headerImage}
                    alt="Header preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                    <Upload size={20} />
                    <span className="text-xs font-medium">Upload Header Image</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleImagePick(e.target.files?.[0] ?? null, setHeaderImage)
                  }
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground">
                Thumbnail Image (4:3 · Shown on news card)
              </label>
              <label className="mt-1.5 flex aspect-[4/3] max-h-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-border bg-muted/20 hover:bg-muted/40">
                {thumbnailImage ? (
                  <img
                    src={thumbnailImage}
                    alt="Thumbnail preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                    <Upload size={20} />
                    <span className="text-xs font-medium">Upload Thumbnail</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleImagePick(e.target.files?.[0] ?? null, setThumbnailImage)
                  }
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-muted-foreground">
              Inside News Images (up to 5)
            </label>
            <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/20 px-4 py-4 text-xs font-medium text-muted-foreground hover:bg-muted/40">
              <Upload size={16} />
              <span>Select up to 5 images</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []).slice(0, 5);
                  setInsideImages(files.map((f) => URL.createObjectURL(f)));
                }}
                className="hidden"
              />
            </label>
            {insideImages.length > 0 && (
              <div className="mt-3 grid grid-cols-5 gap-2">
                {insideImages.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={`Inside preview ${i + 1}`}
                    className="aspect-square w-full rounded-md border object-cover"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Rich Text Editor */}
          <div>
            <label className="block text-xs font-semibold uppercase text-muted-foreground">
              Article Content
            </label>
            <div className="mt-1 overflow-hidden rounded-md border">
              <div className="flex flex-wrap items-center gap-1 border-b bg-muted/40 p-1.5">
                <button
                  type="button"
                  onClick={() => execFormat("bold")}
                  className="rounded p-1.5 hover:bg-muted"
                  title="Bold"
                >
                  <Bold size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("italic")}
                  className="rounded p-1.5 hover:bg-muted"
                  title="Italic"
                >
                  <Italic size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("underline")}
                  className="rounded p-1.5 hover:bg-muted"
                  title="Underline"
                >
                  <Underline size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("formatBlock", "H2")}
                  className="rounded p-1.5 hover:bg-muted"
                  title="Heading"
                >
                  <Heading2 size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("insertUnorderedList")}
                  className="rounded p-1.5 hover:bg-muted"
                  title="Bullet List"
                >
                  <List size={15} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const url = window.prompt("Enter link URL (https://...)");
                    if (url) execFormat("createLink", url);
                  }}
                  className="rounded p-1.5 hover:bg-muted"
                  title="Insert Link"
                >
                  <Link2 size={15} />
                </button>
                <select
                  onChange={(e) => {
                    if (e.target.value) execFormat("fontSize", e.target.value);
                  }}
                  defaultValue=""
                  className="ml-1 rounded border bg-background px-2 py-1 text-xs"
                  title="Font Size"
                >
                  <option value="" disabled>
                    Size
                  </option>
                  <option value="2">Small</option>
                  <option value="3">Normal</option>
                  <option value="5">Large</option>
                </select>
              </div>
              <div
                ref={editorRef}
                contentEditable
                className="min-h-[200px] bg-background p-3 text-sm focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
          >
            Publish Article
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="space-y-6 rounded-lg border bg-card p-6">
      <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b bg-card/95 pb-4 backdrop-blur">
        <div>
          <h2 className="text-xl font-semibold">News Articles</h2>
          <p className="text-sm text-muted-foreground">
            Manage published news and announcements.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <Plus size={16} />
          <span>Create News</span>
        </button>
      </div>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Summary</th>
              <th className="px-4 py-3">Published</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {articles.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                  No news articles yet.
                </td>
              </tr>
            ) : (
              articles.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium">{item.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">{item.summary}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {new Date(item.published_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="rounded p-1.5 text-red-600 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

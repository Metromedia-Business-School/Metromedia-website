import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Trash2,
  Bold,
  Italic,
  Underline,
  List,
  Heading2,
  Upload,
  Link2,
  X,
  Pencil,
  ExternalLink,
  Lock,
} from "lucide-react";
import { invalidateCache } from "@/lib/cache";
import { canEditNewsArticle, isHiddenDeveloperAccount } from "@/lib/rbac";
import { uploadPublicImage } from "@/services/images.service";
import type { CurrentUserContext } from "@/services/users.service";
import {
  createNewsArticle,
  deleteNewsArticle,
  listNewsArticles,
  updateNewsArticle,
  type NewsArticleRecord,
} from "@/services/news.service";

interface StagedInsideImage {
  url: string;
  file?: File;
}

interface NewsManagerProps {
  currentUser?: CurrentUserContext | null;
}

function formatAuthorLabel(
  article: { author_name?: string; author_email?: string },
  viewerIsDeveloper?: boolean
): string {
  if (!viewerIsDeveloper && isHiddenDeveloperAccount({ email: article.author_email })) {
    return "Metromedia Editorial";
  }
  if (!viewerIsDeveloper && article.author_name?.toLowerCase() === "developer") {
    return "Metromedia Editorial";
  }
  return article.author_name || article.author_email || "Admin";
}

export function NewsManager({ currentUser = null }: NewsManagerProps) {
  const [articles, setArticles] = useState<NewsArticleRecord[]>([]);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<NewsArticleRecord | null>(null);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [headerPreview, setHeaderPreview] = useState("");
  const [headerFile, setHeaderFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [insideImages, setInsideImages] = useState<StagedInsideImage[]>([]);
  const [initialHtml, setInitialHtml] = useState("");
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const editorRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);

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

  useEffect(() => {
    if (editorOpen && editorRef.current) {
      editorRef.current.innerHTML = initialHtml;
    }
  }, [editorOpen, editingArticle?.id, initialHtml]);

  const execFormat = (cmd: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
  };

  const openLinkTool = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
    setLinkUrl("https://");
    setShowLinkInput(true);
  };

  const applySavedLink = () => {
    const trimmed = linkUrl.trim();
    if (!trimmed || trimmed === "https://") {
      setShowLinkInput(false);
      return;
    }
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
    document.execCommand("createLink", false, trimmed);
    setShowLinkInput(false);
    setLinkUrl("");
    savedRangeRef.current = null;
  };

  const openCreate = () => {
    setEditingArticle(null);
    setTitle("");
    setSummary("");
    setHeaderPreview("");
    setHeaderFile(null);
    setThumbnailPreview("");
    setThumbnailFile(null);
    setInsideImages([]);
    setInitialHtml("");
    setShowLinkInput(false);
    setLinkUrl("");
    setStatus("");
    setEditorOpen(true);
  };

  const openEdit = (article: NewsArticleRecord) => {
    if (!canEditNewsArticle(currentUser, article)) {
      setStatus("Read-only: only the author or an Admin can edit articles posted by someone else.");
      return;
    }
    setEditingArticle(article);
    setTitle(article.title);
    setSummary(article.summary);
    setHeaderPreview(article.image_url || "");
    setHeaderFile(null);
    setThumbnailPreview(article.thumbnail_url || "");
    setThumbnailFile(null);
    setInsideImages(
      Array.isArray(article.inside_images)
        ? article.inside_images.map((url) => ({ url }))
        : []
    );
    setInitialHtml(article.content || "");
    setShowLinkInput(false);
    setLinkUrl("");
    setStatus("");
    setEditorOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;

    setSaving(true);
    setStatus(
      editingArticle ? "Uploading images and updating article..." : "Uploading images and publishing..."
    );
    try {
      const uploadedHeader = headerFile
        ? await uploadPublicImage(headerFile, "news-header")
        : headerPreview && !headerPreview.startsWith("blob:")
          ? headerPreview
          : "";

      const uploadedThumb = thumbnailFile
        ? await uploadPublicImage(thumbnailFile, "news-thumb")
        : thumbnailPreview && !thumbnailPreview.startsWith("blob:")
          ? thumbnailPreview
          : "";

      const finalInsideUrls = await Promise.all(
        insideImages.map(async (item) => {
          if (item.file) {
            return uploadPublicImage(item.file, "news-inside");
          }
          return item.url;
        })
      );

      const content = editorRef.current?.innerHTML || "";

      if (editingArticle) {
        if (!canEditNewsArticle(currentUser, editingArticle)) {
          throw new Error("You do not have permission to edit this article.");
        }
        await updateNewsArticle(editingArticle.id, {
          title: title.trim(),
          summary: summary.trim(),
          content,
          image_url: uploadedHeader || uploadedThumb || undefined,
          thumbnail_url: uploadedThumb || uploadedHeader || undefined,
          inside_images: finalInsideUrls,
        });
        setStatus("Article updated.");
      } else {
        const baseSlug =
          title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "") || "news";
        const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
        await createNewsArticle({
          title: title.trim(),
          slug,
          summary: summary.trim(),
          content,
          image_url: uploadedHeader || uploadedThumb || undefined,
          thumbnail_url: uploadedThumb || uploadedHeader || undefined,
          inside_images: finalInsideUrls.length > 0 ? finalInsideUrls : [],
        });
        setStatus("News published.");
      }

      invalidateCache("news_articles");
      setEditorOpen(false);
      setEditingArticle(null);
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (article: NewsArticleRecord) => {
    if (!canEditNewsArticle(currentUser, article)) {
      setStatus("Read-only: only the author or an Admin can delete articles posted by someone else.");
      return;
    }
    try {
      await deleteNewsArticle(article.id);
      invalidateCache("news_articles");
      if (editingArticle?.id === article.id) {
        setEditorOpen(false);
        setEditingArticle(null);
      }
      setStatus("Article deleted.");
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Delete failed");
    }
  };

  if (editorOpen) {
    return (
      <section className="space-y-6">
        <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-4 border-b bg-background px-4 pt-6 pb-4 sm:-mx-8 sm:px-8">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <button
                type="button"
                onClick={() => {
                  setEditorOpen(false);
                  setEditingArticle(null);
                }}
                className="font-medium text-muted-foreground hover:text-foreground"
              >
                ← News
              </button>
              <span className="text-muted-foreground">›</span>
              <span className="font-semibold text-foreground">
                {editingArticle ? "Edit Article" : "Create Article"}
              </span>
              {editingArticle && (
                <span className="ml-2 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                  Posted by {formatAuthorLabel(editingArticle, currentUser?.isDeveloper)} ·{" "}
                  {(editingArticle.views ?? 0).toLocaleString()} views
                </span>
              )}
            </div>

          <div className="flex items-center gap-2">
            {editingArticle && (
              <>
                <Link
                  to={`/news/${editingArticle.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <span>Preview Live</span>
                  <ExternalLink size={12} />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(editingArticle)}
                  className="inline-flex items-center gap-1 rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={12} />
                  <span>Delete</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setEditorOpen(false);
                setEditingArticle(null);
              }}
              className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="news-editor-form"
              disabled={saving}
              className="rounded-md bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingArticle
                  ? "Save Changes"
                  : "Publish Article"}
            </button>
          </div>
        </div>

        <form
          id="news-editor-form"
          onSubmit={handleSubmit}
          className="space-y-5 rounded-lg border bg-card p-6"
        >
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
                className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm"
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
                className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase text-muted-foreground">
                  Header Image (16:9 · Inside article)
                </label>
                {headerPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      setHeaderPreview("");
                      setHeaderFile(null);
                    }}
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
              <label className="mt-1.5 flex aspect-[16/9] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-border bg-muted/20 hover:bg-muted/40">
                {headerPreview ? (
                  <img
                    src={headerPreview}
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
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setHeaderFile(file);
                    setHeaderPreview(URL.createObjectURL(file));
                  }}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase text-muted-foreground">
                  Thumbnail Image (4:3 · News cards)
                </label>
                {thumbnailPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      setThumbnailPreview("");
                      setThumbnailFile(null);
                    }}
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
              <label className="mt-1.5 flex aspect-[4/3] max-h-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-border bg-muted/20 hover:bg-muted/40">
                {thumbnailPreview ? (
                  <img
                    src={thumbnailPreview}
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
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setThumbnailFile(file);
                    setThumbnailPreview(URL.createObjectURL(file));
                  }}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase text-muted-foreground">
                Inside News Images ({insideImages.length}/5)
              </label>
            </div>
            {insideImages.length < 5 && (
              <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/20 px-4 py-3 text-xs font-medium text-muted-foreground hover:bg-muted/40">
                <Upload size={16} />
                <span>Add images (up to {5 - insideImages.length} more)</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const remaining = 5 - insideImages.length;
                    const files = Array.from(e.target.files ?? []).slice(0, remaining);
                    if (files.length === 0) return;
                    setInsideImages((prev) => [
                      ...prev,
                      ...files.map((f) => ({ url: URL.createObjectURL(f), file: f })),
                    ]);
                  }}
                  className="hidden"
                />
              </label>
            )}
            {insideImages.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {insideImages.map((img, i) => (
                  <div key={i} className="group relative aspect-square overflow-hidden rounded-md border">
                    <img
                      src={img.url}
                      alt={`Inside image ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setInsideImages((prev) => prev.filter((_, idx) => idx !== i))
                      }
                      className="absolute top-1 right-1 rounded-full bg-black/70 p-1 text-white hover:bg-red-600"
                      title="Remove image"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-muted-foreground">
              Article Content (select text to format or link)
            </label>
            <div className="mt-1 overflow-hidden rounded-md border">
              <div className="flex flex-wrap items-center gap-1 border-b bg-muted/40 p-1.5">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat("bold")}
                  className="rounded p-1.5 hover:bg-muted"
                  title="Bold"
                >
                  <Bold size={15} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat("italic")}
                  className="rounded p-1.5 hover:bg-muted"
                  title="Italic"
                >
                  <Italic size={15} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat("underline")}
                  className="rounded p-1.5 hover:bg-muted"
                  title="Underline"
                >
                  <Underline size={15} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat("formatBlock", "H2")}
                  className="rounded p-1.5 hover:bg-muted"
                  title="Heading"
                >
                  <Heading2 size={15} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat("insertUnorderedList")}
                  className="rounded p-1.5 hover:bg-muted"
                  title="Bullet List"
                >
                  <List size={15} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    openLinkTool();
                  }}
                  className="rounded p-1.5 hover:bg-muted"
                  title="Link Selected Text"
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

              {showLinkInput && (
                <div className="flex items-center gap-2 border-b bg-muted/20 px-3 py-2">
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="flex-1 rounded border bg-background px-2.5 py-1 text-xs"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        applySavedLink();
                      }
                    }}
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={applySavedLink}
                    className="rounded bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
                  >
                    Apply Link
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLinkInput(false)}
                    className="rounded p-1 text-muted-foreground hover:bg-muted"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              <div
                ref={editorRef}
                contentEditable
                className="min-h-[200px] bg-background p-3 text-sm focus:outline-none [&_a]:text-primary [&_a]:underline"
              />
            </div>
          </div>

          {status && <p className="text-sm text-muted-foreground">{status}</p>}

          <div className="flex justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={() => {
                setEditorOpen(false);
                setEditingArticle(null);
              }}
              className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingArticle
                  ? "Save Changes"
                  : "Publish Article"}
            </button>
          </div>
        </form>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-4 border-b bg-background px-4 pt-6 pb-4 sm:-mx-8 sm:px-8">
        <div>
          <h2 className="text-xl font-semibold">News Articles</h2>
          <p className="text-sm text-muted-foreground">
            Click any article to inspect details, manage photos, or edit content.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <Plus size={16} />
          <span>Create News</span>
        </button>
      </div>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      <div className="overflow-x-auto rounded-lg border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Posted By</th>
              <th className="px-4 py-3">Views</th>
              <th className="px-4 py-3">Media</th>
              <th className="px-4 py-3">Published</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {articles.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                  No news articles yet.
                </td>
              </tr>
            ) : (
              articles.map((item) => {
                const insideCount = Array.isArray(item.inside_images)
                  ? item.inside_images.length
                  : 0;
                const canEdit = canEditNewsArticle(currentUser, item);
                return (
                  <tr
                    key={item.id}
                    onClick={() => (canEdit ? openEdit(item) : undefined)}
                    className={
                      canEdit
                        ? "cursor-pointer transition-colors hover:bg-muted/30"
                        : "bg-muted/10"
                    }
                  >
                    <td className="px-4 py-3 font-medium">
                      <div className="flex items-center gap-3">
                        {(item.thumbnail_url || item.image_url) && (
                          <img
                            src={item.thumbnail_url || item.image_url}
                            alt={item.title}
                            className="h-10 w-14 shrink-0 rounded border object-cover"
                          />
                        )}
                        <div>
                          <div>{item.title}</div>
                          <div className="text-xs font-normal text-muted-foreground line-clamp-1">
                            {item.summary}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatAuthorLabel(item, currentUser?.isDeveloper)}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold tabular-nums">
                      {(item.views ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {[
                        item.image_url ? "Header" : null,
                        item.thumbnail_url ? "Thumb" : null,
                        insideCount > 0 ? `${insideCount} inside` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "No images"}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground tabular-nums">
                      {new Date(item.published_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div
                        className="inline-flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {canEdit ? (
                          <>
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="rounded p-1.5 text-primary hover:bg-muted"
                              title="View & edit article"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
                              className="rounded p-1.5 text-red-600 hover:bg-red-50"
                              title="Delete article"
                            >
                              <Trash2 size={15} />
                            </button>
                          </>
                        ) : (
                          <>
                            <Link
                              to={`/news/${item.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                              title="Read live article"
                            >
                              <ExternalLink size={14} />
                            </Link>
                            <span
                              className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                              title="Only the author or an Admin can edit"
                            >
                              <Lock size={10} />
                              Read-only
                            </span>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Lock, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { invalidateCache } from "@/lib/cache";
import { canEditNewsArticle, isHiddenDeveloperAccount } from "@/lib/rbac";
import { uploadPublicImage } from "@/services/images.service";
import {
  createNewsArticle,
  deleteNewsArticle,
  listNewsArticles,
  updateNewsArticle,
  type NewsArticleRecord,
} from "@/services/news.service";
import type { CurrentUserContext } from "@/services/users.service";
import { ConfirmDialog } from "./ConfirmDialog";
import { NewsEditorView, type StagedInsideImage } from "./news/NewsEditorView";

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
  const [deleteTarget, setDeleteTarget] = useState<NewsArticleRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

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
        toast.success(`Updated "${title.trim()}".`);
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
        toast.success(`Published "${title.trim()}".`);
      }

      invalidateCache("news_articles");
      invalidateCache("news_fallback");
      setEditorOpen(false);
      setEditingArticle(null);
      await refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Save failed";
      setStatus(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const requestDelete = (article: NewsArticleRecord) => {
    if (!canEditNewsArticle(currentUser, article)) {
      const msg = "Read-only: only the author or an Admin can delete articles posted by someone else.";
      setStatus(msg);
      toast.error(msg);
      return;
    }
    setDeleteTarget(article);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteNewsArticle(deleteTarget.id);
      invalidateCache("news_articles");
      if (editingArticle?.id === deleteTarget.id) {
        setEditorOpen(false);
        setEditingArticle(null);
      }
      toast.success(`Deleted "${deleteTarget.title}".`);
      setStatus("Article deleted.");
      setDeleteTarget(null);
      await refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Delete failed";
      setStatus(msg);
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  if (editorOpen) {
    return (
      <>
        <NewsEditorView
          editingArticle={editingArticle}
          authorLabel={
            editingArticle ? formatAuthorLabel(editingArticle, currentUser?.isDeveloper) : ""
          }
          title={title}
          setTitle={setTitle}
          summary={summary}
          setSummary={setSummary}
          headerPreview={headerPreview}
          setHeaderPreview={setHeaderPreview}
          setHeaderFile={setHeaderFile}
          thumbnailPreview={thumbnailPreview}
          setThumbnailPreview={setThumbnailPreview}
          setThumbnailFile={setThumbnailFile}
          insideImages={insideImages}
          setInsideImages={setInsideImages}
          editorRef={editorRef}
          execFormat={execFormat}
          openLinkTool={openLinkTool}
          showLinkInput={showLinkInput}
          setShowLinkInput={setShowLinkInput}
          linkUrl={linkUrl}
          setLinkUrl={setLinkUrl}
          applySavedLink={applySavedLink}
          saving={saving}
          status={status}
          onCancel={() => {
            setEditorOpen(false);
            setEditingArticle(null);
          }}
          onDelete={requestDelete}
          onSubmit={handleSubmit}
        />
        <ConfirmDialog
          open={Boolean(deleteTarget)}
          title="Delete News Article"
          description={`Are you sure you want to remove "${deleteTarget?.title || ""}" from the live website?`}
          confirmLabel="Delete Article"
          loading={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      </>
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
                          <div className="line-clamp-1 text-xs font-normal text-muted-foreground">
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
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                      {[
                        item.image_url ? "Header" : null,
                        item.thumbnail_url ? "Thumb" : null,
                        insideCount > 0 ? `${insideCount} inside` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "No images"}
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums text-muted-foreground">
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
                              onClick={() => requestDelete(item)}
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete News Article"
        description={`Are you sure you want to remove "${deleteTarget?.title || ""}" from the live website?`}
        confirmLabel="Delete Article"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}

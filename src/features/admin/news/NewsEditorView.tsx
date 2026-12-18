import { Link } from "react-router-dom";
import {
  Bold,
  ExternalLink,
  Heading2,
  Italic,
  Link2,
  List,
  Trash2,
  Underline,
  Upload,
  X,
} from "lucide-react";
import type { NewsArticleRecord } from "@/services/news.service";

export interface StagedInsideImage {
  url: string;
  file?: File;
}

interface NewsEditorViewProps {
  editingArticle: NewsArticleRecord | null;
  authorLabel: string;
  title: string;
  setTitle: (val: string) => void;
  summary: string;
  setSummary: (val: string) => void;
  headerPreview: string;
  setHeaderPreview: (val: string) => void;
  setHeaderFile: (file: File | null) => void;
  thumbnailPreview: string;
  setThumbnailPreview: (val: string) => void;
  setThumbnailFile: (file: File | null) => void;
  insideImages: StagedInsideImage[];
  setInsideImages: React.Dispatch<React.SetStateAction<StagedInsideImage[]>>;
  editorRef: React.RefObject<HTMLDivElement>;
  execFormat: (cmd: string, value?: string) => void;
  openLinkTool: () => void;
  showLinkInput: boolean;
  setShowLinkInput: (open: boolean) => void;
  linkUrl: string;
  setLinkUrl: (val: string) => void;
  applySavedLink: () => void;
  saving: boolean;
  status: string;
  onCancel: () => void;
  onDelete: (article: NewsArticleRecord) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function NewsEditorView({
  editingArticle,
  authorLabel,
  title,
  setTitle,
  summary,
  setSummary,
  headerPreview,
  setHeaderPreview,
  setHeaderFile,
  thumbnailPreview,
  setThumbnailPreview,
  setThumbnailFile,
  insideImages,
  setInsideImages,
  editorRef,
  execFormat,
  openLinkTool,
  showLinkInput,
  setShowLinkInput,
  linkUrl,
  setLinkUrl,
  applySavedLink,
  saving,
  status,
  onCancel,
  onDelete,
  onSubmit,
}: NewsEditorViewProps) {
  return (
    <section className="space-y-6">
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-4 border-b bg-background px-4 pt-6 pb-4 sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button
            type="button"
            onClick={onCancel}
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
              Posted by {authorLabel} · {(editingArticle.views ?? 0).toLocaleString()} views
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
                onClick={() => onDelete(editingArticle)}
                className="inline-flex items-center gap-1 rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 size={12} />
                <span>Delete</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onCancel}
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
        onSubmit={onSubmit}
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
          <label className="block text-xs font-semibold uppercase text-muted-foreground">
            Inside News Images ({insideImages.length}/5)
          </label>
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
                <div
                  key={i}
                  className="group relative aspect-square overflow-hidden rounded-md border"
                >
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
            onClick={onCancel}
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

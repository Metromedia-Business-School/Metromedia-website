import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { invalidateCache } from "@/lib/cache";
import { PLACEHOLDER_PERSON_IMAGE } from "@/services/images.service";
import {
  deleteProgramme,
  listProgrammes,
  uploadProgrammeImage,
  upsertProgramme,
  type ProgrammeRecord,
} from "@/services/programmes.service";
import { ConfirmDialog } from "./ConfirmDialog";

const FALLBACK_PROGRAMMES: ProgrammeRecord[] = [
  { id: "fallback-p1", title: "Management Development Programme (MDP)", subtitle: "For senior executives, directors, and business leaders", description: "", duration: "Short term executive format", delivery: "In person, hybrid, or executive sessions", certification: "Certificate of Completion", ideal_for: "CEOs, senior managers, founders", image_url: PLACEHOLDER_PERSON_IMAGE, sort_order: 1 },
  { id: "fallback-p2", title: "Management Skills Programme (MSP)", subtitle: "For middle level managers and growth focused entrepreneurs", description: "", duration: "Modular short course", delivery: "Classroom, hybrid, or weekend format", certification: "Certificate of Completion", ideal_for: "Middle managers, unit heads, supervisors", image_url: PLACEHOLDER_PERSON_IMAGE, sort_order: 2 },
  { id: "fallback-p3", title: "Business Skills Programme (BSP)", subtitle: "For young professionals and small business owners", description: "", duration: "Short term foundational programme", delivery: "In person or blended learning", certification: "Certificate of Completion", ideal_for: "Early career professionals, freelancers", image_url: PLACEHOLDER_PERSON_IMAGE, sort_order: 3 },
  { id: "fallback-p4", title: "Executive and Corporate Training", subtitle: "Customized Training Programmes", description: "", duration: "Short term training", delivery: "On site, off site, or hybrid", certification: "Certificate of Completion", ideal_for: "Private & public organisations", image_url: PLACEHOLDER_PERSON_IMAGE, sort_order: 4 },
  { id: "fallback-p5", title: "Executive Masterclasses", subtitle: "Fast track insights for senior leaders", description: "", duration: "1–3 days", delivery: "In person or hybrid", certification: "Certificate of Participation", ideal_for: "Senior executives & business owners", image_url: PLACEHOLDER_PERSON_IMAGE, sort_order: 5 },
  { id: "fallback-p6", title: "Premium Webinars", subtitle: "Learn anytime, anywhere", description: "", duration: "60–90 minutes", delivery: "Online, live with Q&A", certification: "Certificate of Participation", ideal_for: "Busy executives & managers", image_url: PLACEHOLDER_PERSON_IMAGE, sort_order: 6 },
];

export function ProgrammesManager() {
  const [items, setItems] = useState<ProgrammeRecord[]>(FALLBACK_PROGRAMMES);
  const [editing, setEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<number | undefined>(undefined);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [delivery, setDelivery] = useState("");
  const [certification, setCertification] = useState("");
  const [idealFor, setIdealFor] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ProgrammeRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const refresh = async () => {
    try {
      const data = await listProgrammes();
      if (data.length > 0) setItems(data);
    } catch {
      // Keep fallback list when Supabase is offline
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const openForm = (prog?: ProgrammeRecord) => {
    const isFallback = !prog?.id || prog.id.startsWith("fallback-");
    setEditingId(isFallback ? null : prog.id);
    setSortOrder(prog?.sort_order ?? (prog ? items.indexOf(prog) + 1 : items.length + 1));
    setTitle(prog?.title ?? "");
    setSubtitle(prog?.subtitle ?? "");
    setDescription(prog?.description ?? "");
    setDuration(prog?.duration ?? "");
    setDelivery(prog?.delivery ?? "");
    setCertification(prog?.certification ?? "");
    setIdealFor(prog?.ideal_for ?? "");
    setImagePreview(prog?.image_url || PLACEHOLDER_PERSON_IMAGE);
    setPendingFile(null);
    setStatus("");
    setEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setStatus(pendingFile ? "Uploading programme image and saving..." : "Saving programme...");
    try {
      const saved = await upsertProgramme({
        ...(editingId ? { id: editingId } : {}),
        title: title.trim(),
        subtitle: subtitle.trim(),
        description: description.trim(),
        duration: duration.trim(),
        delivery: delivery.trim(),
        certification: certification.trim(),
        ideal_for: idealFor.trim(),
        ...(sortOrder !== undefined ? { sort_order: sortOrder } : {}),
      });

      if (pendingFile) {
        await uploadProgrammeImage(saved.id, pendingFile);
      }
      invalidateCache("programmes");
      setEditing(false);
      setPendingFile(null);
      setStatus("Programme saved.");
      toast.success(`Saved "${title.trim()}".`);
      await refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Save failed";
      setStatus(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleteTarget.id.startsWith("fallback-")) return;
    setDeleting(true);
    try {
      await deleteProgramme(deleteTarget.id);
      invalidateCache("programmes");
      setItems((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success(`Deleted "${deleteTarget.title}".`);
      setStatus("Programme deleted.");
      setDeleteTarget(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Delete failed";
      setStatus(msg);
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  if (editing) {
    return (
      <section className="space-y-6">
        <div className="sticky top-0 z-20 -mx-4 flex items-center justify-between border-b bg-background px-4 pt-6 pb-4 sm:-mx-8 sm:px-8">
          <div className="flex items-center gap-2 text-sm">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="font-medium text-muted-foreground hover:text-foreground"
            >
              ← Programmes
            </button>
            <span className="text-muted-foreground">›</span>
            <span className="font-semibold">Programme Details</span>
          </div>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5 rounded-lg border bg-card p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Programme Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Management Development Programme (MDP)"
                className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Subtitle / Audience
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g. For senior executives, directors, and business leaders"
                className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Duration
              </label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. Short term executive format"
                className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Delivery Format
              </label>
              <input
                type="text"
                value={delivery}
                onChange={(e) => setDelivery(e.target.value)}
                placeholder="e.g. In person, hybrid, or executive sessions"
                className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Certification
              </label>
              <input
                type="text"
                value={certification}
                onChange={(e) => setCertification(e.target.value)}
                placeholder="e.g. Certificate of Completion"
                className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Ideal For
              </label>
              <input
                type="text"
                value={idealFor}
                onChange={(e) => setIdealFor(e.target.value)}
                placeholder="e.g. CEOs, senior managers, founders"
                className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Programme Image (16:9)
            </label>
            <label className="mt-1.5 flex aspect-[16/9] max-h-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-border bg-muted/20 hover:bg-muted/40">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Programme preview"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_PERSON_IMAGE;
                  }}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                  <Upload size={20} />
                  <span className="text-xs font-medium">Upload Programme Image</span>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setPendingFile(file);
                  setImagePreview(URL.createObjectURL(file));
                }}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Programme Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the curriculum, focus areas, and learning outcomes..."
              rows={4}
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm leading-relaxed"
            />
          </div>

          {status && <p className="text-sm text-muted-foreground">{status}</p>}

          <div className="flex justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Programme"}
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
          <h2 className="text-xl font-semibold">Programmes</h2>
          <p className="text-sm text-muted-foreground">
            Manage MDP, MSP, BSP, Executive Training, Masterclasses, and Webinars.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openForm()}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <Plus size={16} />
          <span>Add New Programme</span>
        </button>
      </div>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((prog) => (
          <div
            key={prog.id}
            className="flex flex-col justify-between rounded-lg border bg-card p-5"
          >
            <div>
              <img
                src={prog.image_url || PLACEHOLDER_PERSON_IMAGE}
                alt={prog.title}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_PERSON_IMAGE;
                }}
                className="mb-3 aspect-[16/9] w-full rounded-md border object-cover"
              />
              <div className="font-semibold">{prog.title}</div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                {prog.subtitle}
              </div>
              <div className="mt-2 text-xs text-muted-foreground">
                {prog.duration} · {prog.delivery}
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t pt-3">
              <button
                type="button"
                onClick={() => openForm(prog)}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <Pencil size={12} />
                <span>Edit Programme</span>
              </button>
              {!prog.id.startsWith("fallback-") && (
                <button
                  type="button"
                  onClick={() => setDeleteTarget(prog)}
                  className="rounded p-1 text-red-600 hover:bg-red-50"
                  title="Delete programme"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Programme"
        description={`Remove "${deleteTarget?.title || ""}" from the Programmes page?`}
        confirmLabel="Delete Programme"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}

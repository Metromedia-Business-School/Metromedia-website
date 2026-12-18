import { useEffect, useState } from "react";
import { HelpCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { invalidateCache } from "@/lib/cache";
import {
  deleteFaq,
  listFaqs,
  upsertFaq,
  type FaqRecord,
} from "@/services/faqs.service";
import { ConfirmDialog } from "./ConfirmDialog";

const MAX_FAQS = 10;

interface FaqManagerProps {
  onCountChange?: () => void;
}

export function FaqManager({ onCountChange }: FaqManagerProps) {
  const [items, setItems] = useState<FaqRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sortOrder, setSortOrder] = useState(1);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<FaqRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const atLimit = items.length >= MAX_FAQS;

  const refresh = async () => {
    try {
      const data = await listFaqs();
      setItems(data);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof (err as { message?: unknown })?.message === "string"
            ? (err as { message: string }).message
            : "Failed to load FAQs";
      setStatus(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const openForm = (faq?: FaqRecord) => {
    if (!faq && atLimit) {
      const msg = `Maximum of ${MAX_FAQS} FAQs reached. Edit an existing question or delete one before adding another.`;
      setStatus(msg);
      toast.warning(msg);
      return;
    }
    setEditingId(faq?.id ?? null);
    setQuestion(faq?.question ?? "");
    setAnswer(faq?.answer ?? "");
    setSortOrder(faq?.sort_order ?? items.length + 1);
    setStatus("");
    setEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    setSaving(true);
    setStatus("Saving FAQ...");
    try {
      await upsertFaq({
        ...(editingId ? { id: editingId } : {}),
        question: question.trim(),
        answer: answer.trim(),
        sort_order: Number(sortOrder) || 1,
      });
      invalidateCache("faqs");
      setEditing(false);
      setStatus("FAQ saved.");
      toast.success(editingId ? "FAQ updated." : "New FAQ added.");
      await refresh();
      onCountChange?.();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Save failed";
      setStatus(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteFaq(deleteTarget.id);
      invalidateCache("faqs");
      toast.success("FAQ deleted.");
      setStatus("FAQ deleted.");
      setDeleteTarget(null);
      await refresh();
      onCountChange?.();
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
        <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-4 border-b bg-background px-4 pt-6 pb-4 sm:-mx-8 sm:px-8">
          <div className="flex items-center gap-2 text-sm">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="font-medium text-muted-foreground hover:text-foreground"
            >
              ← FAQs
            </button>
            <span className="text-muted-foreground">›</span>
            <span className="font-semibold text-foreground">
              {editingId ? "Edit FAQ" : "Add FAQ"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 rounded-lg border bg-card p-6">
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Question
              </label>
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. Who can apply to Metromedia Business School?"
                className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Order
              </label>
              <input
                type="number"
                min={1}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Answer
            </label>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Write a clear, helpful answer..."
              rows={5}
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm leading-relaxed"
              required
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
              {saving ? "Saving..." : "Save FAQ"}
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
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold text-foreground">FAQs</h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                atLimit ? "bg-amber-100 text-amber-800" : "bg-muted text-muted-foreground"
              }`}
            >
              {items.length}/{MAX_FAQS}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            Add, edit, reorder, or remove up to {MAX_FAQS} questions shown in the website FAQ accordion.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openForm()}
          disabled={atLimit}
          title={atLimit ? `Maximum of ${MAX_FAQS} FAQs reached` : "Add FAQ"}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} />
          <span>{atLimit ? `Limit Reached (${MAX_FAQS}/${MAX_FAQS})` : "Add FAQ"}</span>
        </button>
      </div>

      {atLimit && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          You have reached the maximum of <strong>{MAX_FAQS} FAQs</strong>. To add a new question, edit an existing FAQ or delete one first.
        </div>
      )}

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      {loading ? (
        <div className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
          Loading FAQs...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border bg-card py-14 text-center">
          <HelpCircle size={28} className="mx-auto mb-2 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            No FAQs yet. Click Add FAQ to create your first question.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((faq, idx) => (
            <article
              key={faq.id}
              className="flex flex-col justify-between gap-3 rounded-lg border bg-card p-5 sm:flex-row sm:items-start"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-muted px-2 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">
                    #{faq.sort_order ?? idx + 1}
                  </span>
                  <h3 className="font-semibold text-foreground">{faq.question}</h3>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{faq.answer}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2 border-t pt-3 sm:border-t-0 sm:pt-0">
                <button
                  type="button"
                  onClick={() => openForm(faq)}
                  className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-muted"
                >
                  <Pencil size={12} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(faq)}
                  className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                  title="Delete FAQ"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete FAQ"
        description={`Remove "${deleteTarget?.question || ""}" from the FAQ section?`}
        confirmLabel="Delete FAQ"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}

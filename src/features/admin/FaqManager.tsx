import { useEffect, useState } from "react";
import { Check, Copy, Database, HelpCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { DEFAULT_FAQS } from "@/data/faqData";
import { invalidateCache } from "@/lib/cache";
import {
  deleteFaq,
  FAQS_SETUP_SQL,
  listFaqs,
  seedDefaultFaqs,
  upsertFaq,
  type FaqRecord,
} from "@/services/faqs.service";

const FALLBACK_ITEMS: FaqRecord[] = DEFAULT_FAQS.map((item, idx) => ({
  id: `fallback-faq-${idx + 1}`,
  ...item,
}));

interface FaqManagerProps {
  onCountChange?: () => void;
}

export function FaqManager({ onCountChange }: FaqManagerProps) {
  const [items, setItems] = useState<FaqRecord[]>(FALLBACK_ITEMS);
  const [tableMissing, setTableMissing] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [emptyInDb, setEmptyInDb] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sortOrder, setSortOrder] = useState(1);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const refresh = async () => {
    try {
      const data = await listFaqs();
      setTableMissing(false);
      if (data.length === 0) {
        setEmptyInDb(true);
        setItems([]);
      } else {
        setEmptyInDb(false);
        setItems(data);
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof (err as { message?: unknown })?.message === "string"
            ? (err as { message: string }).message
            : "";
      const code = (err as { code?: string })?.code;
      if (
        code === "PGRST205" ||
        code === "42P01" ||
        msg.includes("public.faqs") ||
        msg.includes("does not exist")
      ) {
        setTableMissing(true);
        setItems(FALLBACK_ITEMS);
      } else {
        setStatus(msg || "Failed to load FAQs");
      }
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const openForm = (faq?: FaqRecord) => {
    const isFallback = !faq?.id || faq.id.startsWith("fallback-");
    setEditingId(isFallback ? null : faq.id);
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
      await refresh();
      onCountChange?.();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (id.startsWith("fallback-")) return;
    try {
      await deleteFaq(id);
      invalidateCache("faqs");
      setStatus("FAQ deleted.");
      await refresh();
      onCountChange?.();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const handleSeedDefaults = async () => {
    setSaving(true);
    setStatus("Importing default FAQs...");
    try {
      await seedDefaultFaqs();
      invalidateCache("faqs");
      setStatus("Default FAQs imported.");
      await refresh();
      onCountChange?.();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Import failed");
    } finally {
      setSaving(false);
    }
  };

  const handleCopySql = async () => {
    await navigator.clipboard.writeText(FAQS_SETUP_SQL);
    setCopiedSql(true);
    window.setTimeout(() => setCopiedSql(false), 2500);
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
          <h2 className="text-xl font-semibold text-foreground">FAQs</h2>
          <p className="text-sm text-muted-foreground">
            Add, edit, reorder, or remove questions shown in the website FAQ accordion.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openForm()}
          disabled={tableMissing}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          <Plus size={16} />
          <span>Add FAQ</span>
        </button>
      </div>

      {tableMissing && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 space-y-3">
          <div className="flex items-start gap-2.5">
            <Database size={18} className="mt-0.5 shrink-0" />
            <div>
              <div className="font-semibold">Create the `faqs` table in Supabase to enable editing</div>
              <p className="mt-0.5 text-xs text-amber-800">
                Paste the SQL below into your Supabase SQL Editor once, then click Recheck. Until then, the website displays the 6 default FAQs below.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopySql}
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-950"
            >
              {copiedSql ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedSql ? "Copied SQL" : "Copy Setup SQL"}</span>
            </button>
            <button
              type="button"
              onClick={refresh}
              className="rounded-md border border-amber-400 bg-white px-3 py-1.5 text-xs font-medium text-amber-950 hover:bg-amber-100"
            >
              Recheck Table
            </button>
          </div>
        </div>
      )}

      {emptyInDb && !tableMissing && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-6">
          <div className="flex items-center gap-3">
            <HelpCircle size={20} className="text-primary" />
            <div>
              <div className="text-sm font-semibold">No FAQs in database yet</div>
              <div className="text-xs text-muted-foreground">
                Import the 6 existing website FAQs so you can edit or reorder them directly.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSeedDefaults}
            disabled={saving}
            className="rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground"
          >
            Import Default 6 FAQs
          </button>
        </div>
      )}

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      {items.length > 0 && (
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

              {!tableMissing && (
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
                    onClick={() => handleDelete(faq.id)}
                    className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                    title="Delete FAQ"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

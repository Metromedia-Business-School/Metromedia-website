import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import {
  deleteProgramme,
  listProgrammes,
  upsertProgramme,
  type ProgrammeRecord,
} from "@/services/programmes.service";

const FALLBACK_PROGRAMMES: ProgrammeRecord[] = [
  { id: "p1", title: "Management Development Programme (MDP)", subtitle: "For senior executives, directors, and business leaders", description: "", duration: "Short term executive format", delivery: "In person, hybrid, or executive sessions", certification: "Certificate of Completion", ideal_for: "CEOs, senior managers, founders" },
  { id: "p2", title: "Management Skills Programme (MSP)", subtitle: "For middle level managers and growth focused entrepreneurs", description: "", duration: "Modular short course", delivery: "Classroom, hybrid, or weekend format", certification: "Certificate of Completion", ideal_for: "Middle managers, unit heads, supervisors" },
  { id: "p3", title: "Business Skills Programme (BSP)", subtitle: "For young professionals and small business owners", description: "", duration: "Short term foundational programme", delivery: "In person or blended learning", certification: "Certificate of Completion", ideal_for: "Early career professionals, freelancers" },
  { id: "p4", title: "Executive and Corporate Training", subtitle: "Customized Training Programmes", description: "", duration: "Short term training", delivery: "On site, off site, or hybrid", certification: "Certificate of Completion", ideal_for: "Private & public organisations" },
  { id: "p5", title: "Executive Masterclasses", subtitle: "Fast track insights for senior leaders", description: "", duration: "1–3 days", delivery: "In person or hybrid", certification: "Certificate of Participation", ideal_for: "Senior executives & business owners" },
  { id: "p6", title: "Premium Webinars", subtitle: "Learn anytime, anywhere", description: "", duration: "60–90 minutes", delivery: "Online, live with Q&A", certification: "Certificate of Participation", ideal_for: "Busy executives & managers" },
];

export function ProgrammesManager() {
  const [items, setItems] = useState<ProgrammeRecord[]>(FALLBACK_PROGRAMMES);
  const [editing, setEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [delivery, setDelivery] = useState("");
  const [certification, setCertification] = useState("");
  const [idealFor, setIdealFor] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [status, setStatus] = useState("");

  const refresh = async () => {
    try {
      const data = await listProgrammes();
      if (data.length > 0) setItems(data);
    } catch {
      // Keep fallback list when Supabase is not yet connected
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const openForm = (prog?: ProgrammeRecord) => {
    setEditingId(prog?.id && !prog.id.startsWith("p") ? prog.id : null);
    setTitle(prog?.title ?? "");
    setSubtitle(prog?.subtitle ?? "");
    setDescription(prog?.description ?? "");
    setDuration(prog?.duration ?? "");
    setDelivery(prog?.delivery ?? "");
    setCertification(prog?.certification ?? "");
    setIdealFor(prog?.ideal_for ?? "");
    setImagePreview(prog?.image_url ?? "");
    setEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setStatus("Saving...");
    try {
      await upsertProgramme({
        ...(editingId ? { id: editingId } : {}),
        title,
        subtitle,
        description,
        duration,
        delivery,
        certification,
        ideal_for: idealFor,
        image_url: imagePreview || undefined,
      });
      setEditing(false);
      setStatus("Programme saved.");
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Save failed");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProgramme(id);
      setItems((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Delete failed");
    }
  };

  if (editing) {
    return (
      <section className="space-y-6 rounded-lg border bg-card p-6">
        <div className="flex items-center justify-between border-b pb-4">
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
            className="rounded-md border px-3 py-1.5 text-xs font-medium"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Programme title"
              className="rounded-md border px-3 py-2 text-sm"
              required
            />
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Subtitle"
              className="rounded-md border px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="Duration"
              className="rounded-md border px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={delivery}
              onChange={(e) => setDelivery(e.target.value)}
              placeholder="Delivery format"
              className="rounded-md border px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={certification}
              onChange={(e) => setCertification(e.target.value)}
              placeholder="Certification"
              className="rounded-md border px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={idealFor}
              onChange={(e) => setIdealFor(e.target.value)}
              placeholder="Ideal for"
              className="rounded-md border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-muted-foreground">
              Programme Image (16:9)
            </label>
            <label className="mt-1.5 flex aspect-[16/9] max-h-44 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-border bg-muted/20 hover:bg-muted/40">
              {imagePreview ? (
                <img src={imagePreview} alt="Programme preview" className="h-full w-full object-cover" />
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
                  if (file) setImagePreview(URL.createObjectURL(file));
                }}
                className="hidden"
              />
            </label>
          </div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Programme description"
            rows={4}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Save Programme
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b bg-background/95 pb-4 backdrop-blur">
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
              {prog.image_url && (
                <img
                  src={prog.image_url}
                  alt={prog.title}
                  className="mb-3 aspect-[16/9] w-full rounded-md border object-cover"
                />
              )}
              <div className="font-semibold">{prog.title}</div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                {prog.subtitle}
              </div>
              <div className="mt-2 text-xs text-muted-foreground">
                {prog.duration} · {prog.delivery}
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3 border-t pt-3">
              <button
                type="button"
                onClick={() => openForm(prog)}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <Pencil size={12} />
                <span>Edit Programme</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(prog.id)}
                className="rounded p-1 text-red-600 hover:bg-red-50"
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

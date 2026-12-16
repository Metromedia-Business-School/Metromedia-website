import { useEffect, useState } from "react";
import {
  deleteProgramme,
  listProgrammes,
  upsertProgramme,
  type ProgrammeRecord,
} from "@/services/programmes.service";

export function ProgrammesManager() {
  const [items, setItems] = useState<ProgrammeRecord[]>([]);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [delivery, setDelivery] = useState("");
  const [certification, setCertification] = useState("");
  const [idealFor, setIdealFor] = useState("");
  const [status, setStatus] = useState("");

  const refresh = async () => {
    try {
      setItems(await listProgrammes());
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to load programmes");
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setStatus("Saving...");
    try {
      await upsertProgramme({
        title,
        subtitle,
        description,
        duration,
        delivery,
        certification,
        ideal_for: idealFor,
      });
      setTitle("");
      setSubtitle("");
      setDescription("");
      setDuration("");
      setDelivery("");
      setCertification("");
      setIdealFor("");
      setStatus("Programme saved.");
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Save failed");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProgramme(id);
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <section className="space-y-6 rounded-lg border bg-card p-6">
      <div>
        <h2 className="text-xl font-semibold">Programmes</h2>
        <p className="text-sm text-muted-foreground">
          Manage MDP, MSP, BSP, Executive Training, Masterclasses, and Webinars.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Programme title (e.g. Management Development Programme (MDP))"
            className="rounded-md border px-3 py-2 text-sm"
            required
          />
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Subtitle (e.g. For senior executives...)"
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
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Programme description"
          rows={3}
          className="w-full rounded-md border px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Save Programme
        </button>
      </form>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      <ul className="divide-y">
        {items.map((prog) => (
          <li key={prog.id} className="flex items-center justify-between py-3">
            <div>
              <div className="font-medium">{prog.title}</div>
              <div className="text-xs text-muted-foreground">{prog.subtitle}</div>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(prog.id)}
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

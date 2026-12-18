import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, User } from "lucide-react";
import {
  deletePerson,
  listPeople,
  upsertPerson,
  type PersonRecord,
} from "@/services/people.service";

const FALLBACK_FACULTY: PersonRecord[] = [
  { id: "f1", category: "faculty", name: "Adefisayo Awogbade, M.Phil, FCTI, FCA", role: "Faculty Member", bio: "Former Registrar and Chief Executive of the Chartered Institute of Taxation of Nigeria." },
  { id: "f2", category: "faculty", name: "Rev. Tunde Ojo", role: "Faculty Member", bio: "Branding and communication consultant, entrepreneur, and leadership coach." },
  { id: "f3", category: "faculty", name: "Mr. Tunde Lawanson", role: "Faculty Member", bio: "Head of Marketing and Corporate Communications at First HoldCo Plc." },
  { id: "f4", category: "faculty", name: "Mrs. Edith Udeagu", role: "Faculty Member", bio: "IT and management consultant, former Executive Secretary of NIRA." },
];

export function FacultyManager() {
  const [items, setItems] = useState<PersonRecord[]>(FALLBACK_FACULTY);
  const [editing, setEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [status, setStatus] = useState("");

  const refresh = async () => {
    try {
      const data = await listPeople("faculty");
      if (data.length > 0) setItems(data);
    } catch {
      // Keep fallback list when Supabase is not yet connected
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const openForm = (person?: PersonRecord) => {
    setEditingId(person?.id && !person.id.startsWith("f") ? person.id : null);
    setName(person?.name ?? "");
    setRole(person?.role ?? "Faculty Member");
    setBio(person?.bio ?? "");
    setImagePreview(person?.image_url ?? "");
    setEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setStatus("Saving...");
    try {
      await upsertPerson({
        ...(editingId ? { id: editingId } : {}),
        category: "faculty",
        name,
        role: role || "Faculty Member",
        bio,
        image_url: imagePreview || undefined,
      });
      setEditing(false);
      setStatus("Faculty member saved.");
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Save failed");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePerson(id);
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
              ← Faculty
            </button>
            <span className="text-muted-foreground">›</span>
            <span className="font-semibold">Edit Profile Details</span>
          </div>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-md border px-3 py-1.5 text-xs font-medium"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name & credentials"
              className="rounded-md border px-3 py-2 text-sm"
              required
            />
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Title / Specialization"
              className="rounded-md border px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-muted-foreground">
              Photo Upload
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setImagePreview(URL.createObjectURL(file));
              }}
              className="mt-1 block text-xs"
            />
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Preview"
                className="mt-2 h-20 w-20 rounded-lg border object-cover"
              />
            )}
          </div>

          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Biography"
            rows={4}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />

          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Save Faculty Member
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b bg-background/95 pb-4 backdrop-blur">
        <div>
          <h2 className="text-xl font-semibold">Faculty Members</h2>
          <p className="text-sm text-muted-foreground">
            Manage faculty information and public profile details.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openForm()}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <Plus size={16} />
          <span>Add New Faculty</span>
        </button>
      </div>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((person) => (
          <div
            key={person.id}
            className="flex flex-col justify-between rounded-lg border bg-card p-5"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border bg-muted/40 text-muted-foreground">
                {person.image_url ? (
                  <img
                    src={person.image_url}
                    alt={person.name}
                    className="h-full w-full rounded-lg object-cover"
                  />
                ) : (
                  <User size={20} />
                )}
              </div>
              <div>
                <div className="font-semibold">{person.name}</div>
                <div className="text-xs text-muted-foreground">{person.role}</div>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3 border-t pt-3">
              <button
                type="button"
                onClick={() => openForm(person)}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <Pencil size={12} />
                <span>Edit Profile Details</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(person.id)}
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

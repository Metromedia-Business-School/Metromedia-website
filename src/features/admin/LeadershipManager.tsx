import { useEffect, useState } from "react";
import { Pencil, Trash2, User } from "lucide-react";
import {
  deletePerson,
  listPeople,
  upsertPerson,
  type PersonRecord,
} from "@/services/people.service";

export function LeadershipManager() {
  const [items, setItems] = useState<PersonRecord[]>([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [status, setStatus] = useState("");

  const refresh = async () => {
    try {
      setItems(await listPeople("leadership"));
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to load leadership");
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) return;
    setStatus("Saving...");
    try {
      await upsertPerson({
        category: "leadership",
        name,
        role,
        bio,
        image_url: imageUrl || undefined,
      });
      setName("");
      setRole("");
      setBio("");
      setImageUrl("");
      setStatus("Leadership member saved.");
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Save failed");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePerson(id);
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <section className="space-y-6 rounded-lg border bg-card p-6">
      <div>
        <h2 className="text-xl font-semibold">Leadership Team</h2>
        <p className="text-sm text-muted-foreground">
          Add, update, or remove leadership team members.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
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
            placeholder="Role (e.g. Head of School)"
            className="rounded-md border px-3 py-2 text-sm"
            required
          />
        </div>
        <input
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="Photo URL (optional)"
          className="w-full rounded-md border px-3 py-2 text-sm"
        />
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Biography"
          rows={3}
          className="w-full rounded-md border px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Save Leader
        </button>
      </form>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((person) => (
          <div key={person.id} className="flex flex-col justify-between rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border bg-muted/40 text-muted-foreground">
                {person.image_url ? (
                  <img src={person.image_url} alt={person.name} className="h-full w-full rounded-lg object-cover" />
                ) : (
                  <User size={20} />
                )}
              </div>
              <div>
                <div className="font-semibold">{person.name}</div>
                <div className="text-xs text-muted-foreground">{person.role}</div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => {
                  setName(person.name);
                  setRole(person.role);
                  setBio(person.bio);
                  setImageUrl(person.image_url || "");
                }}
                className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium hover:bg-muted"
              >
                <Pencil size={12} />
                <span>Edit Profile Details</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(person.id)}
                className="rounded p-1.5 text-red-600 hover:bg-red-50"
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

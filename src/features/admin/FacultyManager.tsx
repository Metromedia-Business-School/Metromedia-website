import { useEffect, useState } from "react";
import {
  deletePerson,
  listPeople,
  upsertPerson,
  type PersonRecord,
} from "@/services/people.service";

export function FacultyManager() {
  const [items, setItems] = useState<PersonRecord[]>([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [status, setStatus] = useState("");

  const refresh = async () => {
    try {
      setItems(await listPeople("faculty"));
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to load faculty");
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setStatus("Saving...");
    try {
      await upsertPerson({
        category: "faculty",
        name,
        role: role || "Faculty Member",
        bio,
        image_url: imageUrl || undefined,
      });
      setName("");
      setRole("");
      setBio("");
      setImageUrl("");
      setStatus("Faculty member saved.");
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
        <h2 className="text-xl font-semibold">Faculty Members</h2>
        <p className="text-sm text-muted-foreground">
          Add, update, or remove faculty members.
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
            placeholder="Title / Specialization (optional)"
            className="rounded-md border px-3 py-2 text-sm"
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
          Save Faculty Member
        </button>
      </form>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      <ul className="divide-y">
        {items.map((person) => (
          <li key={person.id} className="flex items-center justify-between py-3">
            <div>
              <div className="font-medium">{person.name}</div>
              <div className="text-xs text-muted-foreground">{person.role}</div>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(person.id)}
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

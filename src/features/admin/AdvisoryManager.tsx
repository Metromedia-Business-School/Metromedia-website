import { useEffect, useState } from "react";
import {
  deletePerson,
  listPeople,
  upsertPerson,
  type PersonRecord,
} from "@/services/people.service";

export function AdvisoryManager() {
  const [items, setItems] = useState<PersonRecord[]>([]);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [status, setStatus] = useState("");

  const refresh = async () => {
    try {
      setItems(await listPeople("advisory"));
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to load advisory board");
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
        category: "advisory",
        name,
        role: "Advisory Board Member",
        bio,
        image_url: imageUrl || undefined,
      });
      setName("");
      setBio("");
      setImageUrl("");
      setStatus("Advisory board member saved.");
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
        <h2 className="text-xl font-semibold">Advisory Board Members</h2>
        <p className="text-sm text-muted-foreground">
          Add, edit, or remove advisory board members (name, bio, and photo).
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-3">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name & credentials (e.g. Adefisayo Awogbade, M.Phil, FCTI, FCA)"
          className="w-full rounded-md border px-3 py-2 text-sm"
          required
        />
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
          Save Advisory Member
        </button>
      </form>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      <ul className="divide-y">
        {items.map((person) => (
          <li key={person.id} className="flex items-center justify-between py-3">
            <div>
              <div className="font-medium">{person.name}</div>
              <div className="text-xs text-muted-foreground line-clamp-1">
                {person.bio}
              </div>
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

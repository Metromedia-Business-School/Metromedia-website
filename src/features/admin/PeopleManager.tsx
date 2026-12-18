import { useEffect, useState } from "react";
import { Award, GraduationCap, Pencil, Plus, Search, Trash2, Upload, Users } from "lucide-react";
import { toast } from "sonner";
import { invalidateCache } from "@/lib/cache";
import {
  deleteReplacedPersonImage,
  PLACEHOLDER_PERSON_IMAGE,
  uploadPublicImage,
} from "@/services/images.service";
import {
  deletePerson,
  listPeople,
  upsertPerson,
  type PersonCategory,
  type PersonRecord,
} from "@/services/people.service";
import { ConfirmDialog } from "./ConfirmDialog";

const CATEGORY_META: Record<
  PersonCategory,
  { label: string; addLabel: string; description: string; defaultRole: string; icon: typeof Users }
> = {
  leadership: {
    label: "Leadership",
    addLabel: "Add Leader",
    description: "Executive heads driving strategy and academic excellence.",
    defaultRole: "",
    icon: Users,
  },
  advisory: {
    label: "Advisory Board",
    addLabel: "Add Advisory Member",
    description: "Distinguished advisors guiding institutional governance.",
    defaultRole: "Advisory Board Member",
    icon: Award,
  },
  faculty: {
    label: "Faculty",
    addLabel: "Add Faculty Member",
    description: "Industry practitioners and academic facilitators.",
    defaultRole: "Faculty Member",
    icon: GraduationCap,
  },
};

const FALLBACK_BY_CATEGORY: Record<PersonCategory, PersonRecord[]> = {
  leadership: [
    {
      id: "fallback-l1",
      category: "leadership",
      name: "Mr. Chris A. Adeniyi, FNIM, FCTI, FCA",
      role: "Head of School",
      bio: "Visionary behind Metromedia Business School and Managing Partner of Adeniyi Christopher & Co.",
      image_url:
        "https://yixnayqptywjslypfygy.supabase.co/storage/v1/object/public/site-images/mr-chris-adeniyi.webp",
    },
    {
      id: "fallback-l2",
      category: "leadership",
      name: "Mr. Ademola O. Adeniyi, B.Sc., ACIPM",
      role: "Director of Programmes",
      bio: "Acting Director General and experienced Human Resource & Operations professional.",
      image_url:
        "https://yixnayqptywjslypfygy.supabase.co/storage/v1/object/public/site-images/ademola-adeniyi.webp",
    },
    {
      id: "fallback-l3",
      category: "leadership",
      name: "Mrs. Banke Odelusi",
      role: "Head of Marketing",
      bio: "Results-driven marketing specialist leading the school's market positioning and outreach.",
      image_url: PLACEHOLDER_PERSON_IMAGE,
    },
    {
      id: "fallback-l4",
      category: "leadership",
      name: "Mr. Kehinde Olayinka Adebayo",
      role: "Head of Finance and Accounts",
      bio: "Finance expert ensuring financial sustainability and operational efficiency.",
      image_url: PLACEHOLDER_PERSON_IMAGE,
    },
  ],
  advisory: [
    {
      id: "fallback-a1",
      category: "advisory",
      name: "Adefisayo Awogbade, M.Phil, FCTI, FCA",
      role: "Advisory Board Member",
      bio: "Former Registrar and Chief Executive of the Chartered Institute of Taxation of Nigeria.",
    },
    {
      id: "fallback-a2",
      category: "advisory",
      name: "Mrs. Lucy Nworah",
      role: "Advisory Board Member",
      bio: "Advisory Board Member.",
    },
    {
      id: "fallback-a3",
      category: "advisory",
      name: "Dr. Adedoyin Talabi, FNCS, FITD, Ph.D",
      role: "Advisory Board Member",
      bio: "Cybersecurity scholar and management consultant specialising in risk management and data protection.",
    },
    {
      id: "fallback-a4",
      category: "advisory",
      name: "Mr. Ademola O. Adeniyi, B.Sc., ACIPM",
      role: "Advisory Board Member",
      bio: "Human Resource and Operations Management leader.",
    },
    {
      id: "fallback-a5",
      category: "advisory",
      name: "Amb Wale Ojo Lanre",
      role: "Advisory Board Member",
      bio: "Advisory Board Member.",
    },
  ],
  faculty: [
    {
      id: "fallback-f1",
      category: "faculty",
      name: "Adefisayo Awogbade, M.Phil, FCTI, FCA",
      role: "Faculty Member",
      bio: "Former Registrar and Chief Executive of the Chartered Institute of Taxation of Nigeria.",
    },
    {
      id: "fallback-f2",
      category: "faculty",
      name: "Rev. Tunde Ojo",
      role: "Faculty Member",
      bio: "Branding and communication consultant, entrepreneur, and leadership coach.",
    },
    {
      id: "fallback-f3",
      category: "faculty",
      name: "Mr. Tunde Lawanson",
      role: "Faculty Member",
      bio: "Head of Marketing and Corporate Communications at First HoldCo Plc.",
    },
    {
      id: "fallback-f4",
      category: "faculty",
      name: "Mrs. Edith Udeagu",
      role: "Faculty Member",
      bio: "IT and management consultant, former Executive Secretary of NIRA.",
    },
  ],
};

interface PeopleManagerProps {
  onCountChange?: () => void;
}

export function PeopleManager({ onCountChange }: PeopleManagerProps) {
  const [category, setCategory] = useState<PersonCategory>("leadership");
  const [byCategory, setByCategory] = useState<Record<PersonCategory, PersonRecord[]>>(
    FALLBACK_BY_CATEGORY
  );
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<number | undefined>(undefined);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [originalImageUrl, setOriginalImageUrl] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<PersonRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const refreshAll = async () => {
    const [leadershipRes, advisoryRes, facultyRes] = await Promise.allSettled([
      listPeople("leadership"),
      listPeople("advisory"),
      listPeople("faculty"),
    ]);

    setByCategory((prev) => ({
      leadership:
        leadershipRes.status === "fulfilled" && leadershipRes.value.length > 0
          ? leadershipRes.value
          : prev.leadership,
      advisory:
        advisoryRes.status === "fulfilled" && advisoryRes.value.length > 0
          ? advisoryRes.value
          : prev.advisory,
      faculty:
        facultyRes.status === "fulfilled" && facultyRes.value.length > 0
          ? facultyRes.value
          : prev.faculty,
    }));
  };

  useEffect(() => {
    refreshAll();
  }, []);

  const meta = CATEGORY_META[category];
  const currentList = byCategory[category];
  const filteredList = currentList.filter((person) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      person.name.toLowerCase().includes(q) ||
      person.role.toLowerCase().includes(q) ||
      person.bio.toLowerCase().includes(q)
    );
  });

  const openForm = (person?: PersonRecord) => {
    const isFallback = !person?.id || person.id.startsWith("fallback-");
    setEditingId(isFallback ? null : person.id);
    setSortOrder(person?.sort_order);
    setName(person?.name ?? "");
    setRole(person?.role ?? meta.defaultRole);
    setBio(person?.bio ?? "");
    const safeUrl =
      person?.image_url && !person.image_url.startsWith("blob:")
        ? person.image_url
        : PLACEHOLDER_PERSON_IMAGE;
    setImagePreview(safeUrl);
    setOriginalImageUrl(person?.image_url || "");
    setPendingFile(null);
    setStatus("");
    setEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (category !== "advisory" && !role.trim()) return;

    setSaving(true);
    setStatus(pendingFile ? "Uploading photo and saving profile..." : "Saving profile...");
    try {
      let finalImageUrl = imagePreview;
      if (pendingFile) {
        finalImageUrl = await uploadPublicImage(pendingFile, `people-${category}`);
      } else if (finalImageUrl.startsWith("blob:")) {
        finalImageUrl = PLACEHOLDER_PERSON_IMAGE;
      }

      const saved = await upsertPerson({
        ...(editingId ? { id: editingId } : {}),
        category,
        name: name.trim(),
        role: category === "advisory" ? "Advisory Board Member" : role.trim(),
        bio: bio.trim(),
        image_url: finalImageUrl || undefined,
        ...(sortOrder !== undefined ? { sort_order: sortOrder } : {}),
      });

      if (pendingFile && originalImageUrl && originalImageUrl !== finalImageUrl) {
        await deleteReplacedPersonImage(originalImageUrl, saved.id);
      }

      invalidateCache(`people_${category}`);
      invalidateCache("people_all");
      setEditing(false);
      setPendingFile(null);
      setStatus(`${meta.label} profile saved.`);
      toast.success(`Saved ${name.trim()} (${meta.label}).`);
      await refreshAll();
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
    if (!deleteTarget || deleteTarget.id.startsWith("fallback-")) return;
    setDeleting(true);
    try {
      await deletePerson(deleteTarget.id);
      invalidateCache(`people_${category}`);
      invalidateCache("people_all");
      toast.success(`Removed ${deleteTarget.name}.`);
      setStatus("Profile deleted.");
      setDeleteTarget(null);
      await refreshAll();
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
              ← People / {meta.label}
            </button>
            <span className="text-muted-foreground">›</span>
            <span className="font-semibold text-foreground">
              {editingId ? "Edit Profile Details" : meta.addLabel}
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

        <form onSubmit={handleSave} className="rounded-lg border bg-card p-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Full Name &amp; Credentials
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Mr. Chris A. Adeniyi, FNIM, FCTI, FCA"
                className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
                required
              />
            </div>

            {category !== "advisory" ? (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Role / Title
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder={
                    category === "leadership" ? "e.g. Head of School" : "e.g. Faculty Member"
                  }
                  className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Section
                </label>
                <input
                  type="text"
                  value="Advisory Board"
                  disabled
                  className="mt-1.5 w-full rounded-md border bg-muted/40 px-3 py-2 text-sm text-muted-foreground"
                />
              </div>
            )}
          </div>

          <div className="rounded-lg border bg-muted/20 p-4">
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Profile Photo
            </label>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <img
                src={imagePreview || PLACEHOLDER_PERSON_IMAGE}
                alt={name || "Profile preview"}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_PERSON_IMAGE;
                }}
                className="h-20 w-20 rounded-lg border object-cover object-top"
              />
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border bg-background px-3.5 py-2 text-xs font-medium hover:bg-muted">
                  <Upload size={14} />
                  <span>Upload New Photo</span>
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
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Biography
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Write a concise professional biography..."
              rows={5}
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm leading-relaxed"
            />
          </div>

          {status && <p className="text-sm text-muted-foreground">{status}</p>}

          <div className="flex items-center justify-end gap-3 border-t pt-4">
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
              {saving ? "Saving..." : "Save Profile"}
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
          <h2 className="text-xl font-semibold text-foreground">People Directory</h2>
          <p className="text-sm text-muted-foreground">{meta.description}</p>
        </div>
        <button
          type="button"
          onClick={() => openForm()}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <Plus size={16} />
          <span>{meta.addLabel}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="People categories"
          className="inline-flex rounded-lg border bg-muted/40 p-1"
        >
          {(Object.keys(CATEGORY_META) as PersonCategory[]).map((cat) => {
            const Icon = CATEGORY_META[cat].icon;
            const isSelected = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setCategory(cat);
                  setQuery("");
                }}
                className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon size={14} />
                <span>{CATEGORY_META[cat].label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    isSelected ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {byCategory[cat].length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={14}
            className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Filter ${meta.label.toLowerCase()}...`}
            className="w-full rounded-md border bg-background py-1.5 pr-3 pl-8 text-xs"
          />
        </div>
      </div>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      {filteredList.length === 0 ? (
        <div className="rounded-lg border bg-card py-14 text-center text-sm text-muted-foreground">
          No {meta.label.toLowerCase()} profiles match "{query}".
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filteredList.map((person) => (
            <article
              key={person.id}
              className="flex flex-col justify-between rounded-lg border bg-card p-5 transition-shadow hover:shadow-sm"
            >
              <div className="flex items-start gap-4">
                <img
                  src={
                    person.image_url && !person.image_url.startsWith("blob:")
                      ? person.image_url
                      : PLACEHOLDER_PERSON_IMAGE
                  }
                  alt={person.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_PERSON_IMAGE;
                  }}
                  className="h-14 w-14 shrink-0 rounded-lg border object-cover object-top"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="truncate font-semibold text-foreground">{person.name}</div>
                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                      {meta.label}
                    </span>
                  </div>
                  {category !== "advisory" && (
                    <div className="mt-0.5 text-xs font-medium text-primary">{person.role}</div>
                  )}
                  {person.bio && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {person.bio}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t pt-3">
                <button
                  type="button"
                  onClick={() => openForm(person)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                >
                  <Pencil size={12} />
                  <span>Edit Profile Details</span>
                </button>
                {!person.id.startsWith("fallback-") && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(person)}
                    className="rounded p-1 text-red-600 hover:bg-red-50"
                    title="Remove profile"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Profile"
        description={`Remove ${deleteTarget?.name || "this profile"} from the ${meta.label} directory?`}
        confirmLabel="Remove"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}

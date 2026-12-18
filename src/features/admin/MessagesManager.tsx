import { useEffect, useMemo, useState } from "react";
import { Inbox, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteContactMessage,
  listContactMessages,
  markMessageRead,
  type ContactMessageRecord,
} from "@/services/messages.service";
import { ConfirmDialog } from "./ConfirmDialog";

export function MessagesManager() {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ContactMessageRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessageRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [status, setStatus] = useState("");

  const refresh = async () => {
    try {
      setMessages(await listContactMessages());
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to load messages");
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.sender_name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
    );
  }, [messages, query]);

  const handleView = async (msg: ContactMessageRecord) => {
    setSelected(msg);
    if (msg.status === "unread") {
      try {
        await markMessageRead(msg.id);
        toast.success("Marked inquiry as read.");
        await refresh();
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : "Could not mark message as read";
        setStatus(errMsg);
        toast.error(errMsg);
      }
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteContactMessage(deleteTarget.id);
      if (selected?.id === deleteTarget.id) setSelected(null);
      toast.success("Inquiry deleted.");
      setDeleteTarget(null);
      await refresh();
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Failed to delete message";
      setStatus(errMsg);
      toast.error(errMsg);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="sticky top-0 z-20 -mx-4 border-b bg-background px-4 pt-6 pb-4 sm:-mx-8 sm:px-8">
        <h2 className="text-xl font-semibold">Contact Messages</h2>
        <p className="text-sm text-muted-foreground">
          Messages submitted from the website Contact Us form.
        </p>
      </div>

      {/* Search bar */}
      <div className="rounded-lg border bg-card p-4">
        <div className="relative">
          <Search
            size={15}
            className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search messages by sender name, email, subject, or message..."
            className="w-full rounded-md border bg-background py-2 pr-4 pl-9 text-xs"
          />
        </div>
      </div>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      {filtered.length === 0 ? (
        <div className="rounded-lg border bg-card py-16 text-center">
          <Inbox size={32} className="mx-auto mb-2 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">No messages yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Sender</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((msg) => (
                <tr
                  key={msg.id}
                  onClick={() => handleView(msg)}
                  className="cursor-pointer hover:bg-muted/30"
                >
                  <td className="px-4 py-3">
                    <div className="font-medium">{msg.sender_name}</div>
                    <div className="text-xs text-muted-foreground">{msg.email}</div>
                  </td>
                  <td className="px-4 py-3">{msg.subject}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        msg.status === "unread"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {msg.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {new Date(msg.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(msg);
                      }}
                      className="rounded p-1.5 text-red-600 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg space-y-3 rounded-lg border bg-card p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b pb-3">
              <div className="sticky top-0 z-20 border-b bg-background pt-2 pb-4">
                <h3 className="text-base font-semibold">{selected.subject}</h3>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  From: {selected.sender_name} ({selected.email}) ·{" "}
                  {new Date(selected.created_at).toLocaleDateString()}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-md border px-2.5 py-1 text-xs font-medium hover:bg-muted"
              >
                Close
              </button>
            </div>
            <p className="whitespace-pre-wrap pt-1 text-sm">{selected.message}</p>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Contact Message"
        description={`Delete inquiry from ${deleteTarget?.sender_name || "this sender"}?`}
        confirmLabel="Delete Message"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}

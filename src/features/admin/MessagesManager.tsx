import { useEffect, useMemo, useState } from "react";
import { Download, Inbox, Search, Trash2 } from "lucide-react";
import {
  deleteContactMessage,
  listContactMessages,
  markMessageRead,
  type ContactMessageRecord,
} from "@/services/messages.service";

export function MessagesManager() {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ContactMessageRecord | null>(null);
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
      await markMessageRead(msg.id);
      await refresh();
    }
  };

  const handleDelete = async (id: string) => {
    await deleteContactMessage(id);
    if (selected?.id === id) setSelected(null);
    await refresh();
  };

  const handleExportCsv = () => {
    const rows = [
      ["Sender", "Email", "Subject", "Message", "Status", "Date"],
      ...filtered.map((m) => [
        m.sender_name,
        m.email,
        m.subject,
        m.message.replace(/\n/g, " "),
        m.status,
        new Date(m.created_at).toLocaleDateString(),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mmbs-messages.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Contact Messages</h2>
        <p className="text-sm text-muted-foreground">
          Messages submitted from the website Contact Us form.
        </p>
      </div>

      {/* Search + Export bar (Oriade Adunni style) */}
      <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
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
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700"
        >
          <Download size={13} />
          <span>Export Excel</span>
        </button>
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
                        handleDelete(msg.id);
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
        <div className="rounded-lg border bg-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{selected.subject}</h3>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-xs text-muted-foreground hover:underline"
            >
              Close
            </button>
          </div>
          <div className="text-xs text-muted-foreground">
            From: {selected.sender_name} ({selected.email})
          </div>
          <p className="pt-2 text-sm">{selected.message}</p>
        </div>
      )}
    </section>
  );
}

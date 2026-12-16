import { useEffect, useMemo, useState } from "react";
import { Inbox, Search } from "lucide-react";
import {
  deleteContactMessage,
  listContactMessages,
  markMessageRead,
  type ContactMessageRecord,
} from "@/services/messages.service";

export function MessagesManager() {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [query, setQuery] = useState("");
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

  const handleMarkRead = async (id: string) => {
    await markMessageRead(id);
    await refresh();
  };

  const handleDelete = async (id: string) => {
    await deleteContactMessage(id);
    await refresh();
  };

  return (
    <section className="space-y-6 rounded-lg border bg-card p-6">
      <div>
        <h2 className="text-xl font-semibold">Contact Messages</h2>
        <p className="text-sm text-muted-foreground">
          Messages submitted from the website Contact Us form.
        </p>
      </div>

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
          className="w-full rounded-md border py-2 pr-4 pl-9 text-sm"
        />
      </div>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      {filtered.length === 0 ? (
        <div className="rounded-md border py-12 text-center">
          <Inbox size={32} className="mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No messages yet.</p>
        </div>
      ) : (
        <ul className="divide-y">
          {filtered.map((msg) => (
            <li key={msg.id} className="space-y-2 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold">{msg.sender_name}</span>{" "}
                  <span className="text-xs text-muted-foreground">({msg.email})</span>
                </div>
                <div className="flex items-center gap-2">
                  {msg.status === "unread" && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(msg.id)}
                      className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground"
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id)}
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="text-sm font-medium">{msg.subject}</div>
              <p className="text-sm text-muted-foreground">{msg.message}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

import { adminFetch } from "@/lib/adminApi";

export interface ContactMessageRecord {
  id: string;
  sender_name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: "unread" | "read" | "archived";
  created_at: string;
}

export async function listContactMessages(): Promise<ContactMessageRecord[]> {
  const { messages } = await adminFetch<{ messages: ContactMessageRecord[] }>(
    "/api/admin/messages/list"
  );
  return messages ?? [];
}

export async function markMessageRead(id: string): Promise<void> {
  await adminFetch("/api/admin/messages/read", { body: { id } });
}

export async function deleteContactMessage(id: string): Promise<void> {
  await adminFetch("/api/admin/messages/delete", { body: { id } });
}

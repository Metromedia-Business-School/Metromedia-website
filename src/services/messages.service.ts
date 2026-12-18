import { supabase } from "@/lib/supabase";
import { recordAuditLog } from "./audit.service";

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
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ContactMessageRecord[];
}

export async function markMessageRead(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from("contact_messages")
    .update({ status: "read" })
    .eq("id", id);
  if (error) throw error;
  void recordAuditLog("MARKED_MESSAGE_READ", { id });
}

export async function deleteContactMessage(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from("contact_messages").delete().eq("id", id);
  if (error) throw error;
  void recordAuditLog("DELETED_MESSAGE", { id });
}

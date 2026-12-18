import { Eye, MessageSquare, Newspaper, Users } from "lucide-react";
import type { AdminTab } from "../AdminSidebar";

interface OverviewKpisProps {
  totalViews: number;
  viewsToday: number;
  uniqueVisitors: number;
  newsCount: number;
  totalNewsViews: number;
  totalPeople: number;
  programmesCount: number;
  unreadMessages: number;
  totalMessages: number;
  allowedTabs: AdminTab[];
  onNavigate: (tab: AdminTab) => void;
}

export function OverviewKpis({
  totalViews,
  viewsToday,
  uniqueVisitors,
  newsCount,
  totalNewsViews,
  totalPeople,
  programmesCount,
  unreadMessages,
  totalMessages,
  allowedTabs,
  onNavigate,
}: OverviewKpisProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-lg border border-border bg-card p-5 text-left">
        <div className="flex items-center justify-between text-xs font-semibold uppercase text-muted-foreground">
          <span>Website Views</span>
          <Eye size={15} />
        </div>
        <div className="mt-2 text-2xl font-bold tabular-nums">
          {totalViews.toLocaleString()}
        </div>
        <div className="mt-1 text-xs text-muted-foreground tabular-nums">
          {viewsToday} today · {uniqueVisitors} visitors (30d)
        </div>
      </div>

      <button
        type="button"
        onClick={() => onNavigate("news")}
        className="rounded-lg border border-border bg-card p-5 text-left transition-shadow hover:shadow-sm"
      >
        <div className="flex items-center justify-between text-xs font-semibold uppercase text-muted-foreground">
          <span>News</span>
          <Newspaper size={15} />
        </div>
        <div className="mt-2 text-2xl font-bold tabular-nums">{newsCount}</div>
        <div className="mt-1 text-xs text-muted-foreground tabular-nums">
          Live articles · {totalNewsViews.toLocaleString()} views
        </div>
      </button>

      <button
        type="button"
        onClick={() => allowedTabs.includes("people") && onNavigate("people")}
        className={`rounded-lg border border-border bg-card p-5 text-left ${
          allowedTabs.includes("people") ? "transition-shadow hover:shadow-sm" : "cursor-default"
        }`}
      >
        <div className="flex items-center justify-between text-xs font-semibold uppercase text-muted-foreground">
          <span>People &amp; Courses</span>
          <Users size={15} />
        </div>
        <div className="mt-2 text-2xl font-bold tabular-nums">
          {totalPeople + programmesCount}
        </div>
        <div className="mt-1 text-xs text-muted-foreground tabular-nums">
          {totalPeople} profiles · {programmesCount} programmes
        </div>
      </button>

      <button
        type="button"
        onClick={() => allowedTabs.includes("messages") && onNavigate("messages")}
        className={`rounded-lg border border-border bg-card p-5 text-left ${
          allowedTabs.includes("messages")
            ? "transition-shadow hover:shadow-sm"
            : "cursor-default"
        }`}
      >
        <div className="flex items-center justify-between text-xs font-semibold uppercase text-muted-foreground">
          <span>Unread Inquiries</span>
          <MessageSquare size={15} />
        </div>
        <div className="mt-2 text-2xl font-bold tabular-nums">
          {allowedTabs.includes("messages") ? unreadMessages : "—"}
        </div>
        <div className="mt-1 text-xs text-muted-foreground tabular-nums">
          {allowedTabs.includes("messages")
            ? `${totalMessages} total submissions`
            : "Admin permission only"}
        </div>
      </button>
    </div>
  );
}

import { ArrowRight, Mail, Megaphone, Newspaper } from "lucide-react";
import type { ContactMessageRecord } from "@/services/messages.service";
import type { NewsArticleRecord } from "@/services/news.service";
import type { AdminTab } from "../AdminSidebar";

interface ActionQueueCardProps {
  canViewMessages: boolean;
  canManageBanner: boolean;
  messages: ContactMessageRecord[];
  news: NewsArticleRecord[];
  bannerEnabled: boolean;
  bannerText: string;
  onNavigate: (tab: AdminTab) => void;
}

export function ActionQueueCard({
  canViewMessages,
  canManageBanner,
  messages,
  news,
  bannerEnabled,
  bannerText,
  onNavigate,
}: ActionQueueCardProps) {
  const recentMessages = messages.slice(0, 4);
  const unreadCount = messages.filter((m) => m.status === "unread").length;
  const recentNews = news.slice(0, 4);

  return (
    <div className="flex flex-col justify-between space-y-5 rounded-lg border border-border bg-card p-6 lg:col-span-5">
      {canViewMessages ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-foreground">Recent Inquiries</h2>
              <p className="text-xs text-muted-foreground">
                {unreadCount > 0
                  ? `${unreadCount} unread message${unreadCount === 1 ? "" : "s"} awaiting reply`
                  : "Latest contact form submissions"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("messages")}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <span>Open Inbox</span>
              <ArrowRight size={12} />
            </button>
          </div>

          {recentMessages.length === 0 ? (
            <div className="rounded-md border border-dashed bg-muted/20 p-5 text-center text-xs text-muted-foreground">
              <Mail size={18} className="mx-auto mb-1.5 opacity-50" />
              No contact inquiries received yet.
            </div>
          ) : (
            <div className="divide-y rounded-md border">
              {recentMessages.map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => onNavigate("messages")}
                  className="flex w-full items-start justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/40"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {msg.status === "unread" && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                      )}
                      <span className="truncate text-xs font-semibold text-foreground">
                        {msg.sender_name}
                      </span>
                    </div>
                    <p className="truncate text-[11px] text-muted-foreground">{msg.subject}</p>
                  </div>
                  <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                    {new Date(msg.created_at).toLocaleDateString()}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-foreground">Recently Published News</h2>
              <p className="text-xs text-muted-foreground">Latest articles live on the site</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("news")}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <span>Manage News</span>
              <ArrowRight size={12} />
            </button>
          </div>

          {recentNews.length === 0 ? (
            <div className="rounded-md border border-dashed bg-muted/20 p-5 text-center text-xs text-muted-foreground">
              <Newspaper size={18} className="mx-auto mb-1.5 opacity-50" />
              No live articles published yet.
            </div>
          ) : (
            <div className="divide-y rounded-md border">
              {recentNews.map((article) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => onNavigate("news")}
                  className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/40"
                >
                  <span className="truncate text-xs font-medium text-foreground">
                    {article.title}
                  </span>
                  <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                    {(article.views ?? 0).toLocaleString()} views
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => canManageBanner && onNavigate("banner")}
        className={`flex items-center justify-between rounded-md border bg-muted/30 p-3 text-left transition-colors ${
          canManageBanner ? "hover:bg-muted/60" : "cursor-default"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <Megaphone size={16} className="shrink-0 text-primary" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-foreground">Announcement Banner</div>
            <div className="truncate text-[11px] text-muted-foreground">
              {bannerText || "Configure top site banner & links"}
            </div>
          </div>
        </div>
        <span
          className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
            bannerEnabled
              ? "bg-emerald-100 text-emerald-700"
              : "bg-slate-200 text-slate-600"
          }`}
        >
          {bannerEnabled ? "Live" : "Hidden"}
        </span>
      </button>
    </div>
  );
}

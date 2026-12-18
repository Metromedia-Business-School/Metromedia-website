import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Newspaper,
  Users,
  Megaphone,
  BookOpen,
  MessageSquare,
  HelpCircle,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import logoImg from "@/assets/images/logo.webp";

export type AdminTab =
  | "overview"
  | "news"
  | "people"
  | "programmes"
  | "faqs"
  | "messages"
  | "banner"
  | "settings";

interface AdminSidebarProps {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  onSignOut: () => void;
  unreadCount?: number;
  allowedTabs?: AdminTab[];
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "news", label: "News", icon: Newspaper },
  { id: "people", label: "People", icon: Users },
  { id: "programmes", label: "Programmes", icon: BookOpen },
  { id: "faqs", label: "FAQs", icon: HelpCircle },
  { id: "messages", label: "Messages", icon: MessageSquare },
  { id: "banner", label: "Banner & Links", icon: Megaphone },
  { id: "settings", label: "Settings", icon: Settings },
];

export function AdminSidebar({
  activeTab,
  setActiveTab,
  mobileOpen,
  setMobileOpen,
  onSignOut,
  unreadCount = 0,
  allowedTabs,
}: AdminSidebarProps) {
  const visibleItems = allowedTabs
    ? NAV_ITEMS.filter((item) => allowedTabs.includes(item.id))
    : NAV_ITEMS;

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 pb-4">
        <div className="w-full">
          <img
            src={logoImg}
            alt="Metromedia Business School"
            className="h-auto max-h-14 w-full object-contain object-left"
          />
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="shrink-0 rounded p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto py-4 pr-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={18} />
                <span>{item.label}</span>
              </span>
              {item.id === "messages" && unreadCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                    isActive
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-primary/10 text-primary"
                  }`}
                >
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="shrink-0 space-y-1.5 border-t border-slate-200 pt-4">
        <Link
          to="/"
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <ExternalLink size={16} />
          <span>View Website</span>
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Topbar */}
      <header className="fixed top-0 right-0 left-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-md border border-slate-200 p-2 text-slate-700"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
        <img
          src={logoImg}
          alt="Metromedia Business School"
          className="h-7 w-auto object-contain"
        />
        <button
          type="button"
          onClick={onSignOut}
          className="rounded-md p-2 text-red-600 hover:bg-red-50"
          aria-label="Sign out"
        >
          <LogOut size={18} />
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-dvh w-64 bg-white shadow-xl">
            {navContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden h-dvh w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        {navContent}
      </aside>
    </>
  );
}

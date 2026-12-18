import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Newspaper,
  Users,
  GraduationCap,
  Megaphone,
  BookOpen,
  MessageSquare,
  Award,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import logoImg from "@/assets/images/logo.webp";

export type AdminTab = "overview" | "news" | "leadership" | "advisory" | "faculty" | "programmes" | "messages" | "banner";

interface AdminSidebarProps {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "news", label: "News", icon: Newspaper },
  { id: "leadership", label: "Leadership", icon: Users },
  { id: "advisory", label: "Advisory Board", icon: Award },
  { id: "faculty", label: "Faculty", icon: GraduationCap },
  { id: "programmes", label: "Programmes", icon: BookOpen },
  { id: "messages", label: "Messages", icon: MessageSquare },
  { id: "banner", label: "Banner", icon: Megaphone },
];

export function AdminSidebar({
  activeTab,
  setActiveTab,
  mobileOpen,
  setMobileOpen,
  onSignOut,
}: AdminSidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col p-4">
      <div className="flex-1 space-y-6 overflow-y-auto pr-1">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex w-full items-center">
            <img src={logoImg} alt="Metromedia Business School" className="h-auto max-h-14 w-full object-contain object-left" />
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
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
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="shrink-0 space-y-2 border-t border-slate-200 pt-4">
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
        <img src={logoImg} alt="Metromedia Business School" className="h-7 w-auto object-contain" />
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
          <aside className="relative z-10 h-full w-64 bg-white shadow-xl">
            {navContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        {navContent}
      </aside>
    </>
  );
}

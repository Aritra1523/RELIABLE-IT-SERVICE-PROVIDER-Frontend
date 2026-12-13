"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  LayoutDashboard,
  TrendingUp,
  Building2,
  FolderKanban,
  CheckSquare,
  Users,
  BarChart3,
  Settings,
  Layers,
  X,
  ExternalLink,
} from "lucide-react";
import { setSidebarOpen } from "@/store/slices/uiSlice";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["admin", "manager", "developer"] },
  { label: "Leads CRM", href: "/leads", icon: TrendingUp, roles: ["admin", "manager"] },
  { label: "Clients", href: "/clients", icon: Building2, roles: ["admin", "manager"] },
  { label: "Projects", href: "/projects", icon: FolderKanban, roles: ["admin", "manager", "developer"] },
  { label: "Tasks", href: "/tasks", icon: CheckSquare, roles: ["admin", "manager", "developer"] },
  { label: "Team", href: "/team", icon: Users, roles: ["admin", "manager"] },
  { label: "Reports", href: "/reports", icon: BarChart3, roles: ["admin", "manager"] },
  { label: "Settings", href: "/settings", icon: Settings, roles: ["admin", "manager", "developer"] },
];

export function Sidebar() {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const sidebarOpen = useSelector((state) => state.ui.sidebarOpen);
  const user = useSelector((state) => state.auth.user);

  const role = user?.role || "developer";
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(role));
  const closeMobile = () => dispatch(setSidebarOpen(false));

  const sidebarContent = (
    <div className="flex h-full flex-col bg-sidebar text-slate-300">
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
        <Link href="/dashboard" className="flex items-center gap-2.5 text-white">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 shadow-sm">
            <Layers className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight">AgencyFlow</span>
            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">Workspace</span>
          </div>
        </Link>
        <button
          type="button"
          onClick={closeMobile}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-sidebar-hover hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Operations</p>
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMobile}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-brand-600/15 text-white ring-1 ring-inset ring-brand-500/30"
                  : "text-slate-400 hover:bg-sidebar-hover hover:text-slate-100"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-brand-500" : "text-slate-400")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3 space-y-1">
        <Link
          href="/"
          onClick={closeMobile}
          className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-sidebar-hover hover:text-white"
        >
          <span>Public Website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]" onClick={closeMobile} />
          <div className="relative z-10 w-64 max-w-[80vw] shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}

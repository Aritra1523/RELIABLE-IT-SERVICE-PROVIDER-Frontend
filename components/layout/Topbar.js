"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { Menu, Search, Bell, LogOut, Settings, CheckCheck, ChevronDown } from "lucide-react";
import { toggleSidebar, setUnreadNotifications } from "@/store/slices/uiSlice";
import { clearUser } from "@/store/slices/authSlice";
import { authService } from "@/services/authService";
import { notificationService } from "@/services/notificationService";
import { getInitials, formatRelativeTime } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

export function Topbar() {
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const unreadCount = useSelector((state) => state.ui.unreadNotifications);

  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await notificationService.list();
      setNotifications(data.notifications || []);
      dispatch(setUnreadNotifications(data.unreadCount || 0));
    } catch {
      // Ignore silent polling errors
    }
  }, [dispatch]);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 45000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      dispatch(setUnreadNotifications(0));
      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error(error?.message || "Could not update notifications");
    }
  };

  const handleNotificationClick = async (item) => {
    try {
      if (!item.isRead) {
        await notificationService.markRead(item._id);
        setNotifications((prev) =>
          prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n))
        );
        dispatch(setUnreadNotifications(Math.max(0, unreadCount - 1)));
      }
    } catch {
      // ignore
    }
    setNotifOpen(false);
    if (item.link) router.push(item.link);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session regardless
    }
    dispatch(clearUser());
    toast.success("Signed out successfully");
    router.push("/login");
  };

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/projects?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={() => dispatch(toggleSidebar())}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <form onSubmit={handleGlobalSearch} className="relative hidden w-full max-w-sm sm:block">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </form>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
              loadNotifications();
            }}
            aria-label="Notifications"
            className="relative rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-rose-600 ring-2 ring-white" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">Notifications</span>
                  {unreadCount > 0 && <Badge tone="brand">{unreadCount} new</Badge>}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark read
                  </button>
                )}
              </div>

              <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-xs text-slate-400">You&apos;re all caught up.</p>
                ) : (
                  notifications.map((item) => (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => handleNotificationClick(item)}
                      className={`block w-full px-4 py-3 text-left text-xs transition-colors hover:bg-slate-50 ${
                        !item.isRead ? "bg-brand-50/30" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-slate-900">{item.title}</p>
                        {!item.isRead && <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />}
                      </div>
                      <p className="mt-1 text-slate-600">{item.message}</p>
                      <p className="mt-1.5 text-[11px] text-slate-400">{formatRelativeTime(item.createdAt)}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        {user && (
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2.5 rounded-lg border border-transparent px-2 py-1.5 text-left transition-colors hover:border-slate-200 hover:bg-slate-50"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">
                {getInitials(user.name)}
              </div>
              <div className="hidden leading-tight sm:block">
                <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                <p className="text-[11px] capitalize text-slate-500">{user.role}</p>
              </div>
              <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
                <div className="border-b border-slate-100 px-3.5 py-2.5">
                  <p className="truncate text-xs font-semibold text-slate-900">{user.name}</p>
                  <p className="truncate text-[11px] text-slate-500">{user.email}</p>
                  <Badge status={user.role} className="mt-2 capitalize">{user.role}</Badge>
                </div>
                <div className="p-1">
                  <Link
                    href="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Settings className="h-3.5 w-3.5 text-slate-400" />
                    Profile & Security
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

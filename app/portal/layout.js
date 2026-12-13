"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { Layers, LogOut, ShieldCheck } from "lucide-react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { authService } from "@/services/authService";
import { clearUser } from "@/store/slices/authSlice";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

function PortalChrome({ children }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const companyName = user?.clientId?.companyName || "Client Organization";

  const handleSignOut = async () => {
    try {
      await authService.logout();
    } catch {
      // ignore
    }
    dispatch(clearUser());
    toast.success("Signed out of Client Portal");
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/portal" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
                <Layers className="h-4 w-4" />
              </div>
              <span className="text-base font-semibold tracking-tight text-slate-900">AgencyFlow</span>
            </Link>
            <Badge tone="success">Client Portal</Badge>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-slate-900">{user?.name}</p>
              <p className="text-[11px] text-slate-500">{companyName}</p>
            </div>
            <Button variant="secondary" size="sm" onClick={handleSignOut}>
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="border-b border-emerald-100 bg-emerald-50/60 py-2">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 text-xs text-emerald-800 sm:px-6">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Private workspace isolated strictly to <strong>{companyName}</strong>.</span>
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}

export default function ClientPortalLayout({ children }) {
  return (
    <AuthGuard allowedRoles={["client"]}>
      <PortalChrome>{children}</PortalChrome>
    </AuthGuard>
  );
}

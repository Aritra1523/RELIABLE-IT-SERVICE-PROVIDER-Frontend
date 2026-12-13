"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { Loader2 } from "lucide-react";
import { authService } from "@/services/authService";
import { setUser, clearUser } from "@/store/slices/authSlice";

export function AuthGuard({ allowedRoles = [], children }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [checking, setChecking] = useState(!isAuthenticated);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      try {
        const currentUser = user || (await authService.getMe());
        if (!active) return;

        dispatch(setUser(currentUser));

        if (allowedRoles.length > 0 && !allowedRoles.includes(currentUser.role)) {
          router.replace(currentUser.role === "client" ? "/portal" : "/dashboard");
          return;
        }
        setChecking(false);
      } catch {
        if (!active) return;
        dispatch(clearUser());
        router.replace("/login");
      }
    }

    verifySession();
    return () => {
      active = false;
    };
  }, [dispatch, router, user, allowedRoles.join(",")]);

  if (checking || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-brand-600" />
          <p className="text-xs font-medium">Verifying workspace session...</p>
        </div>
      </div>
    );
  }

  return children;
}

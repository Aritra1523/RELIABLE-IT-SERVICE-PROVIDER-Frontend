import Link from "next/link";
import { Layers, ShieldCheck } from "lucide-react";

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      <div className="hidden flex-col justify-between bg-sidebar p-10 text-slate-300 lg:col-span-5 lg:flex">
        <Link href="/" className="flex items-center gap-2.5 text-white">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
            <Layers className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold tracking-tight">AgencyFlow</span>
        </Link>

        <div className="max-w-md space-y-4">
          <h1 className="text-2xl font-semibold leading-snug text-white">
            Built for agencies that treat delivery like a product.
          </h1>
          <p className="text-sm leading-relaxed text-slate-400">
            Manage inbound leads, track engineering milestones, monitor team workload, and keep every client informed in one secure workspace.
          </p>
          <div className="flex items-center gap-2.5 pt-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>HttpOnly JWT cookies & server-side RBAC enforced on every endpoint.</span>
          </div>
        </div>

        <p className="text-xs text-slate-500">&copy; {new Date().getFullYear()} AgencyFlow Platform</p>
      </div>

      <div className="flex flex-col items-center justify-center bg-slate-50 px-4 py-12 sm:px-8 lg:col-span-7">
        <Link href="/" className="mb-8 flex items-center gap-2 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Layers className="h-4 w-4" />
          </div>
          <span className="text-base font-semibold text-slate-900">AgencyFlow</span>
        </Link>
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}

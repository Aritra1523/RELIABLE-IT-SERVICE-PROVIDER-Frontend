"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Eye, EyeOff, Lock } from "lucide-react";
import { authService } from "@/services/authService";
import { setUser } from "@/store/slices/authSlice";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";

const DEMO_ROLES = [
  { role: "Admin", email: "admin@agencyflow.io", password: "Password@123" },
  { role: "Manager", email: "manager@agencyflow.io", password: "Password@123" },
  { role: "Developer", email: "dev@agencyflow.io", password: "Password@123" },
  { role: "Client", email: "client@northstar.io", password: "Password@123" },
];

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "admin@agencyflow.io", password: "Password@123" },
  });

  const handleDemoFill = (account) => {
    setValue("email", account.email, { shouldValidate: true });
    setValue("password", account.password, { shouldValidate: true });
    toast.info(`Loaded ${account.role} credentials`);
  };

  const onSubmit = async (values) => {
    try {
      const user = await authService.login(values);
      dispatch(setUser(user));
      toast.success(`Welcome back, ${user.name}`);
      router.push(user.role === "client" ? "/portal" : "/dashboard");
    } catch (error) {
      toast.error(error?.message || "Invalid email or password");
    }
  };

  return (
    <Card className="shadow-md">
      <CardContent className="p-7">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-900">Sign in to AgencyFlow</h2>
          <p className="mt-1 text-sm text-slate-500">Enter your workspace credentials to continue.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input label="Email address" type="email" placeholder="you@agencyflow.io" error={errors.email?.message} {...register("email")} />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-medium text-slate-700">Password</label>
              <Link href="/forgot-password" className="text-xs font-medium text-brand-600 hover:text-brand-700">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className={`w-full rounded-lg border bg-white px-3 py-2 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errors.password
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                    : "border-slate-300 focus:border-brand-600 focus:ring-brand-500/20"
                }`}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs font-medium text-rose-600">{errors.password.message}</p>}
          </div>

          <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
            <Lock className="h-4 w-4" />
            Sign In
          </Button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Seeded Demo Accounts (Click to Fill)
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {DEMO_ROLES.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => handleDemoFill(acc)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left transition-colors hover:border-brand-300 hover:bg-brand-50/40"
              >
                <p className="text-xs font-semibold text-slate-800">{acc.role}</p>
                <p className="truncate text-[11px] text-slate-500">{acc.email}</p>
              </button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

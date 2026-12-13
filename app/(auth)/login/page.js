// "use client";

// import { useState } from "react";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import { useDispatch } from "react-redux";
// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { z } from "zod";
// import { toast } from "sonner";
// import { Eye, EyeOff, Lock } from "lucide-react";
// import { authService } from "@/services/authService";
// import { setUser } from "@/store/slices/authSlice";
// import { Card, CardContent } from "@/components/ui/Card";
// import { Input } from "@/components/ui/FormFields";
// import { Button } from "@/components/ui/Button";

// const DEMO_ROLES = [
//   { role: "Admin", email: "admin@BEESIDE.io", password: "Password@123" },
//   { role: "Manager", email: "manager@BEESIDE.io", password: "Password@123" },
//   { role: "Developer", email: "dev@BEESIDE.io", password: "Password@123" },
//   { role: "Client", email: "client@northstar.io", password: "Password@123" },
// ];

// const loginSchema = z.object({
//   email: z.string().email("Enter a valid email address"),
//   password: z.string().min(6, "Password must be at least 6 characters"),
// });

// export default function LoginPage() {
//   const router = useRouter();
//   const dispatch = useDispatch();
//   const [showPassword, setShowPassword] = useState(false);

//   const {
//     register,
//     handleSubmit,
//     setValue,
//     formState: { errors, isSubmitting },
//   } = useForm({
//     resolver: zodResolver(loginSchema),
//     // defaultValues: { email: "admin@BEESIDE.io", password: "Password@123" },
//   });

//   const handleDemoFill = (account) => {
//     setValue("email", account.email, { shouldValidate: true });
//     setValue("password", account.password, { shouldValidate: true });
//     toast.info(`Loaded ${account.role} credentials`);
//   };

//   const onSubmit = async (values) => {
//     try {
//       const user = await authService.login(values);
//       dispatch(setUser(user));
//       toast.success(`Welcome back, ${user.name}`);
//       router.push(user.role === "client" ? "/portal" : "/dashboard");
//     } catch (error) {
//       toast.error(error?.message || "Invalid email or password");
//     }
//   };

//   return (
//     <Card className="shadow-md">
//       <CardContent className="p-7">
//         <div className="mb-6">
//           <h2 className="text-xl font-semibold text-slate-900">Sign in to Reliable It Service Provider</h2>
//           <p className="mt-1 text-sm text-slate-500">Enter your workspace credentials to continue.</p>
//         </div>

//         <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
//           <Input label="Email address" type="email" placeholder="you@BEESIDE.io" error={errors.email?.message} {...register("email")} />

//           <div className="space-y-1.5">
//             <div className="flex items-center justify-between">
//               <label htmlFor="password" className="text-sm font-medium text-slate-700">Password</label>
//               <Link href="/forgot-password" className="text-xs font-medium text-brand-600 hover:text-brand-700">
//                 Forgot password?
//               </Link>
//             </div>
//             <div className="relative">
//               <input
//                 id="password"
//                 type={showPassword ? "text" : "password"}
//                 placeholder="Enter your password"
//                 className={`w-full rounded-lg border bg-white px-3 py-2 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
//                   errors.password
//                     ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
//                     : "border-slate-300 focus:border-brand-600 focus:ring-brand-500/20"
//                 }`}
//                 {...register("password")}
//               />
//               <button
//                 type="button"
//                 onClick={() => setShowPassword((prev) => !prev)}
//                 aria-label={showPassword ? "Hide password" : "Show password"}
//                 className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
//               >
//                 {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
//               </button>
//             </div>
//             {errors.password && <p className="text-xs font-medium text-rose-600">{errors.password.message}</p>}
//           </div>

//           <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
//             <Lock className="h-4 w-4" />
//             Sign In
//           </Button>
//         </form>

//         {/* <div className="mt-6 border-t border-slate-100 pt-5">
//           <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
//             Seeded Demo Accounts (Click to Fill)
//           </p>
//           <div className="mt-2.5 grid grid-cols-2 gap-2">
//             {DEMO_ROLES.map((acc) => (
//               <button
//                 key={acc.email}
//                 type="button"
//                 onClick={() => handleDemoFill(acc)}
//                 className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left transition-colors hover:border-brand-300 hover:bg-brand-50/40"
//               >
//                 <p className="text-xs font-semibold text-slate-800">{acc.role}</p>
//                 <p className="truncate text-[11px] text-slate-500">{acc.email}</p>
//               </button>
//             ))}
//           </div>
//         </div> */}
//       </CardContent>
//     </Card>
//   );
// }

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Eye, EyeOff, Lock, ShieldCheck, Headset, Activity } from "lucide-react";
import { authService } from "@/services/authService";
import { setUser } from "@/store/slices/authSlice";
import { Input } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";

const DEMO_ROLES = [
  { role: "Admin", email: "admin@BEESIDE.io", password: "Password@123" },
  { role: "Manager", email: "manager@BEESIDE.io", password: "Password@123" },
  { role: "Developer", email: "dev@BEESIDE.io", password: "Password@123" },
  { role: "Client", email: "client@northstar.io", password: "Password@123" },
];

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

/* ---------- presentation-only helpers ---------- */

function LogoMark({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path
        d="M20 2.5 35 11.25v17.5L20 37.5 5 28.75v-17.5L20 2.5Z"
        className="fill-brand-600"
      />
      <path
        d="M20 10.5 28 15.1v9.8L20 29.5 12 24.9v-9.8l8-4.6Z"
        className="fill-white"
      />
      <circle cx="20" cy="20" r="3.2" className="fill-brand-600" />
    </svg>
  );
}

const HIGHLIGHTS = [
  {
    icon: Headset,
    title: "Support that answers",
    text: "Raise a ticket and track it from first reply to resolution.",
  },
  {
    icon: Activity,
    title: "Projects in plain view",
    text: "Milestones, hours and deliverables in one shared workspace.",
  },
  {
    icon: ShieldCheck,
    title: "Access you control",
    text: "Role-based permissions for your team and your clients.",
  },
];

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
    // defaultValues: { email: "admin@BEESIDE.io", password: "Password@123" },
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
    // fixed + inset-0 lets this page fill the screen even if a parent auth layout wraps it
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
      <div className="grid min-h-full lg:grid-cols-[1.05fr_1fr]">
        {/* ============ Brand panel ============ */}
        <aside className="relative hidden overflow-hidden bg-slate-950 text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
          {/* honeycomb texture */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
            aria-hidden="true"
          >
            <defs>
              <pattern id="hex" width="56" height="97" patternUnits="userSpaceOnUse" patternTransform="scale(1)">
                <path
                  d="M28 0 56 16v32L28 64 0 48V16L28 0Zm0 64 28 16v17M0 80l28-16"
                  fill="none"
                  stroke="white"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hex)" />
          </svg>
          {/* soft brand glow */}
          <div className="pointer-events-none absolute -bottom-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-brand-600/30 blur-3xl" />

          <div className="relative flex items-center gap-3">
            <LogoMark />
            <span className="text-lg font-semibold tracking-tight">Reliable IT Service Provider</span>
          </div>

          <div className="relative max-w-lg">
            <h1 className="text-4xl font-semibold leading-[1.15] tracking-tight xl:text-5xl">
              One workspace for every project, ticket and client.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-slate-300">
              Sign in to manage delivery, support your customers and keep your whole team on the same page.
            </p>

            <ul className="mt-10 space-y-5">
              {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-inset ring-white/15">
                    <Icon className="h-5 w-5 text-brand-300" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-400">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Reliable IT Service Provider. All rights reserved.
          </p>
        </aside>

        {/* ============ Form panel ============ */}
        <main className="flex flex-col px-6 py-8 sm:px-12 lg:px-16 xl:px-24">
          {/* mobile brand */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <LogoMark className="h-8 w-8" />
            <span className="text-base font-semibold text-slate-900">Reliable IT Service Provider</span>
          </div>

          <div className="flex flex-1 items-center">
            <div className="mx-auto w-full max-w-md py-10">
              <div className="mb-8">
                <h2 className="text-3xl font-semibold tracking-tight text-slate-900">Welcome back</h2>
                <p className="mt-2 text-sm text-slate-500">
                  Sign in to Reliable IT Service Provider with your workspace credentials.
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                <Input
                  label="Email address"
                  type="email"
                  placeholder="you@BEESIDE.io"
                  error={errors.email?.message}
                  {...register("email")}
                />

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="password" className="text-sm font-medium text-slate-700">
                      Password
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-xs font-medium text-brand-600 transition-colors hover:text-brand-700 focus:outline-none focus-visible:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      className={`w-full rounded-lg border bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:outline-none focus:ring-4 ${
                        errors.password
                          ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
                          : "border-slate-300 hover:border-slate-400 focus:border-brand-600 focus:ring-brand-500/15"
                      }`}
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs font-medium text-rose-600">{errors.password.message}</p>
                  )}
                </div>

                <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
                  <Lock className="h-4 w-4" />
                  Sign In
                </Button>
              </form>

              {/* {" "}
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
              </div> */}

              <p className="mt-8 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Your connection is encrypted and your session is protected.
              </p>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 lg:hidden">
            &copy; {new Date().getFullYear()} Reliable IT Service Provider
          </p>
        </main>
      </div>
    </div>
  );
}
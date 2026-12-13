"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, MailCheck } from "lucide-react";
import { authService } from "@/services/authService";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";

const forgotSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotSchema) });

  const onSubmit = async ({ email }) => {
    try {
      const res = await authService.forgotPassword(email);
      setSent(true);
      toast.success(res.message || "Reset instructions sent if account exists.");
    } catch (error) {
      toast.error(error?.message || "Could not process reset request.");
    }
  };

  return (
    <Card className="shadow-md">
      <CardContent className="p-7">
        {sent ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <MailCheck className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">Check your inbox</h2>
            <p className="mt-1.5 text-sm text-slate-500">
              If an AgencyFlow account matches that email, we&apos;ve sent password reset instructions.
            </p>
            <Link href="/login" className="mt-6 inline-block">
              <Button variant="secondary" size="sm">
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Sign In
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-semibold text-slate-900">Reset your password</h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter your account email and we&apos;ll send you a secure reset link.
            </p>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
              <Input label="Email address" type="email" placeholder="you@agencyflow.io" error={errors.email?.message} {...register("email")} />
              <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
                Send Reset Link
              </Button>
            </form>
            <div className="mt-5 text-center">
              <Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900">
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Sign In
              </Link>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

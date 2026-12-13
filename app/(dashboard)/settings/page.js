"use client";

import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Save, Shield } from "lucide-react";
import { authService } from "@/services/authService";
import { setUser } from "@/store/slices/authSlice";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";

const passwordSchema = z
  .object({
    currentPassword: z.string().min(6, "Enter your current password"),
    newPassword: z.string().min(8, "New password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export default function SettingsPage() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("");
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [deadlineAlerts, setDeadlineAlerts] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setDesignation(user.designation || "");
      setEmailAlerts(user.notificationPrefs?.emailAlerts !== false);
      setDeadlineAlerts(user.notificationPrefs?.deadlineAlerts !== false);
    }
  }, [user]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(passwordSchema),
  });

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await authService.updateProfile({
        name,
        phone,
        designation,
        notificationPrefs: { emailAlerts, deadlineAlerts },
      });
      dispatch(setUser(updated));
      toast.success("Profile saved to database");
    } catch (err) {
      toast.error(err?.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (values) => {
    try {
      await authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success("Password updated securely");
      reset();
    } catch (err) {
      toast.error(err?.message || "Failed to change password");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Account Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Update your profile details, password security, and notification preferences.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Synced across projects, comments, and notifications</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
                <Input label="Work Email" value={user?.email || ""} disabled />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <Input label="Designation" value={designation} onChange={(e) => setDesignation(e.target.value)} />
              </div>
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Notification Preferences</p>
                <label className="flex items-center justify-between text-sm text-slate-700">
                  <span>Email notifications for assigned tasks & leads</span>
                  <input type="checkbox" checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-brand-600" />
                </label>
                <label className="flex items-center justify-between text-sm text-slate-700">
                  <span>Deadline approaching alerts</span>
                  <input type="checkbox" checked={deadlineAlerts} onChange={(e) => setDeadlineAlerts(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-brand-600" />
                </label>
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" size="sm" isLoading={savingProfile}><Save className="h-4 w-4" /> Save Profile</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>Re-hashed with bcrypt on the backend</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(handlePasswordChange)} className="space-y-4">
              <Input label="Current Password" type="password" error={errors.currentPassword?.message} {...register("currentPassword")} />
              <Input label="New Password" type="password" error={errors.newPassword?.message} {...register("newPassword")} />
              <Input label="Confirm New Password" type="password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
              <Button type="submit" variant="dark" className="w-full" isLoading={isSubmitting}>
                <Shield className="h-4 w-4" /> Update Password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

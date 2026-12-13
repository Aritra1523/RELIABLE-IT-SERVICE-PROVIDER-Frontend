"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2, Send } from "lucide-react";
import { leadService } from "@/services/leadService";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";

const enquirySchema = z.object({
  name: z.string().min(2, "Please enter your full name"),
  company: z.string().min(2, "Please enter your company name"),
  email: z.string().email("Please enter a valid work email"),
  phone: z.string().min(7, "Please enter a valid phone number"),
  requiredService: z.string().min(1, "Select the service you need"),
  budget: z.coerce.number().min(500, "Estimated budget must be at least $500"),
  message: z.string().min(10, "Briefly describe your project goals (min 10 chars)"),
});

const SERVICE_OPTIONS = [
  { value: "SaaS MVP Development", label: "SaaS MVP Development" },
  { value: "Custom Web App", label: "Custom Web Application" },
  { value: "E-Commerce Platform", label: "E-Commerce Platform" },
  { value: "UI/UX Redesign", label: "UI/UX Product Redesign" },
  { value: "Dedicated Engineering Team", label: "Dedicated Engineering Team" },
];

export function EnquiryForm() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(enquirySchema),
    defaultValues: { requiredService: "", budget: 15000 },
  });

  const onSubmit = async (data) => {
    try {
      await leadService.submitPublicEnquiry(data);
      toast.success("Enquiry logged in our CRM! Our team will reach out within 24 hours.");
      setSubmitted(true);
      reset();
    } catch (error) {
      toast.error(error?.message || "Failed to submit enquiry. Please try again.");
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50/50 p-8 text-center">
        <CheckCircle2 className="h-10 w-10 text-emerald-600" />
        <h3 className="mt-3 text-lg font-semibold text-slate-900">Thank you for reaching out</h3>
        <p className="mt-1.5 max-w-sm text-sm text-slate-600">
          Your project brief has been saved directly into AgencyFlow&apos;s Lead CRM. An account manager will contact you shortly.
        </p>
        <Button variant="secondary" size="sm" className="mt-5" onClick={() => setSubmitted(false)}>
          Send another enquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Full Name" placeholder="Sophia Chen" error={errors.name?.message} {...register("name")} />
        <Input label="Company Name" placeholder="CloudScale AI" error={errors.company?.message} {...register("company")} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Work Email" type="email" placeholder="sophia@company.com" error={errors.email?.message} {...register("email")} />
        <Input label="Phone Number" placeholder="+1 (415) 555-0192" error={errors.phone?.message} {...register("phone")} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select label="Required Service" placeholder="Select a service..." options={SERVICE_OPTIONS} error={errors.requiredService?.message} {...register("requiredService")} />
        <Input label="Estimated Budget (USD)" type="number" min="500" step="500" placeholder="25000" error={errors.budget?.message} {...register("budget")} />
      </div>

      <Textarea label="Project Scope & Timeline" placeholder="Tell us about the product you're building, target launch window, or key technical requirements..." rows={4} error={errors.message?.message} {...register("message")} />

      <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
        <Send className="h-4 w-4" />
        Submit Project Enquiry
      </Button>
    </form>
  );
}

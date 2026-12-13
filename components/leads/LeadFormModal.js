"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { toInputDate } from "@/lib/utils";

export const LEAD_STAGES = ["New", "Contacted", "Qualified", "Proposal Sent", "Converted", "Lost"];
const LEAD_SOURCES = ["Website Enquiry", "LinkedIn", "Referral", "Cold Outreach", "Partner"];

const leadSchema = z.object({
  name: z.string().min(2, "Lead name is required"),
  company: z.string().min(2, "Company name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(7, "Phone number required"),
  requiredService: z.string().min(2, "Required service is required"),
  budget: z.coerce.number().min(0, "Budget must be 0 or greater"),
  source: z.enum(LEAD_SOURCES),
  assignedTo: z.string().optional(),
  followUpDate: z.string().optional(),
  status: z.enum(LEAD_STAGES),
  message: z.string().optional(),
});

export function LeadFormModal({ isOpen, onClose, initialLead, teamMembers = [], onSave }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(leadSchema) });

  useEffect(() => {
    if (isOpen) {
      reset(
        initialLead
          ? {
              name: initialLead.name || "",
              company: initialLead.company || "",
              email: initialLead.email || "",
              phone: initialLead.phone || "",
              requiredService: initialLead.requiredService || "",
              budget: initialLead.budget || 0,
              source: initialLead.source || "Website Enquiry",
              assignedTo: initialLead.assignedTo?._id || initialLead.assignedTo || "",
              followUpDate: toInputDate(initialLead.followUpDate),
              status: initialLead.status || "New",
              message: initialLead.message || "",
            }
          : {
              name: "",
              company: "",
              email: "",
              phone: "",
              requiredService: "SaaS MVP Development",
              budget: 15000,
              source: "Website Enquiry",
              assignedTo: teamMembers[0]?._id || "",
              followUpDate: toInputDate(new Date()),
              status: "New",
              message: "",
            }
      );
    }
  }, [isOpen, initialLead, reset, teamMembers]);

  const submitForm = async (values) => {
    const ok = await onSave(values, initialLead?._id);
    if (ok) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={initialLead ? "Edit Lead" : "Add New Lead"}
      description="Track incoming business opportunities through the agency pipeline."
    >
      <form onSubmit={handleSubmit(submitForm)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Contact Name" error={errors.name?.message} {...register("name")} />
          <Input label="Company" error={errors.company?.message} {...register("company")} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Email" type="email" error={errors.email?.message} {...register("email")} />
          <Input label="Phone" error={errors.phone?.message} {...register("phone")} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Required Service" placeholder="e.g., Custom Web App" error={errors.requiredService?.message} {...register("requiredService")} />
          <Input label="Estimated Budget (USD)" type="number" error={errors.budget?.message} {...register("budget")} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select label="Lead Source" options={LEAD_SOURCES.map((s) => ({ value: s, label: s }))} error={errors.source?.message} {...register("source")} />
          <Select
            label="Assigned Owner"
            placeholder="Unassigned"
            options={teamMembers.map((m) => ({ value: m._id, label: m.name }))}
            error={errors.assignedTo?.message}
            {...register("assignedTo")}
          />
          <Select label="Pipeline Stage" options={LEAD_STAGES.map((s) => ({ value: s, label: s }))} error={errors.status?.message} {...register("status")} />
        </div>
        <Input label="Next Follow-Up Date" type="date" error={errors.followUpDate?.message} {...register("followUpDate")} />
        <Textarea label="Enquiry Notes / Requirements" rows={3} error={errors.message?.message} {...register("message")} />

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>{initialLead ? "Save Changes" : "Create Lead"}</Button>
        </div>
      </form>
    </Modal>
  );
}

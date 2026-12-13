"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";

const clientSchema = z.object({
  name: z.string().min(2, "Primary contact name is required"),
  companyName: z.string().min(2, "Company name is required"),
  email: z.string().email("Valid email address is required"),
  phone: z.string().min(7, "Phone number is required"),
  industry: z.string().min(2, "Industry is required"),
  website: z.string().optional(),
  address: z.string().optional(),
  status: z.enum(["Active", "Inactive", "Pending"]),
  notes: z.string().optional(),
});

export function ClientFormModal({ isOpen, onClose, initialClient, onSave }) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(clientSchema),
  });

  useEffect(() => {
    if (isOpen) {
      reset(
        initialClient
          ? {
              name: initialClient.name || "",
              companyName: initialClient.companyName || "",
              email: initialClient.email || "",
              phone: initialClient.phone || "",
              industry: initialClient.industry || "Software & Technology",
              website: initialClient.website || "",
              address: initialClient.address || "",
              status: initialClient.status || "Active",
              notes: initialClient.notes || "",
            }
          : {
              name: "",
              companyName: "",
              email: "",
              phone: "",
              industry: "Software & Technology",
              website: "",
              address: "",
              status: "Active",
              notes: "",
            }
      );
    }
  }, [isOpen, initialClient, reset]);

  const submitForm = async (values) => {
    const ok = await onSave(values, initialClient?._id);
    if (ok) onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" title={initialClient ? "Edit Client" : "Add New Client"} description="Maintain company details, billing contact, and account status.">
      <form onSubmit={handleSubmit(submitForm)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Contact Name" error={errors.name?.message} {...register("name")} />
          <Input label="Company Name" error={errors.companyName?.message} {...register("companyName")} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Email" type="email" error={errors.email?.message} {...register("email")} />
          <Input label="Phone" error={errors.phone?.message} {...register("phone")} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Industry" error={errors.industry?.message} {...register("industry")} />
          <Input label="Website" placeholder="https://company.com" error={errors.website?.message} {...register("website")} />
          <Select label="Client Status" options={[{ value: "Active", label: "Active" }, { value: "Pending", label: "Pending" }, { value: "Inactive", label: "Inactive" }]} error={errors.status?.message} {...register("status")} />
        </div>
        <Input label="Office Address" error={errors.address?.message} {...register("address")} />
        <Textarea label="Account Notes" rows={3} error={errors.notes?.message} {...register("notes")} />

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>{initialClient ? "Save Changes" : "Create Client"}</Button>
        </div>
      </form>
    </Modal>
  );
}

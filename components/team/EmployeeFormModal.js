"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/Modal";
import { Input, Select } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { toInputDate } from "@/lib/utils";

const DEPARTMENTS = ["Leadership", "Delivery", "Engineering", "Design", "Sales & CRM", "QA & DevOps"];

const employeeSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid work email is required"),
  phone: z.string().optional(),
  designation: z.string().min(2, "Designation is required"),
  department: z.string().min(1, "Select department"),
  role: z.enum(["admin", "manager", "developer"]),
  joiningDate: z.string().min(1, "Joining date is required"),
  status: z.enum(["Active", "Inactive"]),
  password: z.string().optional(),
});

export function EmployeeFormModal({ isOpen, onClose, initialEmployee, onSave }) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(employeeSchema),
  });

  useEffect(() => {
    if (isOpen) {
      reset(
        initialEmployee
          ? {
              name: initialEmployee.name || "",
              email: initialEmployee.email || "",
              phone: initialEmployee.phone || "",
              designation: initialEmployee.designation || "",
              department: initialEmployee.department || "Engineering",
              role: initialEmployee.role || "developer",
              joiningDate: toInputDate(initialEmployee.joiningDate),
              status: initialEmployee.status || "Active",
              password: "",
            }
          : {
              name: "",
              email: "",
              phone: "",
              designation: "",
              department: "Engineering",
              role: "developer",
              joiningDate: toInputDate(new Date()),
              status: "Active",
              password: "Password@123",
            }
      );
    }
  }, [isOpen, initialEmployee, reset]);

  const submitForm = async (values) => {
    const payload = { ...values };
    if (initialEmployee || !payload.password) delete payload.password;
    const ok = await onSave(payload, initialEmployee?._id);
    if (ok) onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" title={initialEmployee ? "Edit Team Member" : "Add Team Member"} description="Configure role permissions, department assignment, and account status.">
      <form onSubmit={handleSubmit(submitForm)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Full Name" error={errors.name?.message} {...register("name")} />
          <Input label="Work Email" type="email" error={errors.email?.message} {...register("email")} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Phone" error={errors.phone?.message} {...register("phone")} />
          <Input label="Designation" placeholder="e.g., Senior Backend Engineer" error={errors.designation?.message} {...register("designation")} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select label="Department" options={DEPARTMENTS.map((d) => ({ value: d, label: d }))} error={errors.department?.message} {...register("department")} />
          <Select label="System Role" options={[{ value: "admin", label: "Admin" }, { value: "manager", label: "Manager" }, { value: "developer", label: "Developer" }]} error={errors.role?.message} {...register("role")} />
          <Select label="Account Status" options={[{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }]} error={errors.status?.message} {...register("status")} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Joining Date" type="date" error={errors.joiningDate?.message} {...register("joiningDate")} />
          {!initialEmployee && (
            <Input label="Temporary Password" type="text" hint="Employee can change this in Settings" error={errors.password?.message} {...register("password")} />
          )}
        </div>
        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>{initialEmployee ? "Save Changes" : "Add Member"}</Button>
        </div>
      </form>
    </Modal>
  );
}

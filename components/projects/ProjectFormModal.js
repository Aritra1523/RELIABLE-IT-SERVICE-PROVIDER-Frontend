"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { toInputDate } from "@/lib/utils";

export const PROJECT_STATUSES = ["Planning", "In Progress", "On Hold", "Review", "Completed"];
const PROJECT_TYPES = ["Web Application", "SaaS Platform", "E-Commerce", "Mobile App", "UI/UX Redesign", "API & Cloud Migration"];

const projectSchema = z.object({
  name: z.string().min(3, "Project name is required"),
  client: z.string().min(1, "Select a client"),
  projectType: z.string().min(1, "Select project type"),
  startDate: z.string().min(1, "Start date is required"),
  deadline: z.string().min(1, "Deadline is required"),
  budget: z.coerce.number().min(0, "Budget must be 0 or greater"),
  manager: z.string().min(1, "Assign a project manager"),
  status: z.enum(PROJECT_STATUSES),
  progress: z.coerce.number().min(0).max(100),
  description: z.string().min(5, "Add a brief project scope description"),
});

export function ProjectFormModal({ isOpen, onClose, initialProject, clients = [], teamMembers = [], onSave }) {
  const [selectedDevs, setSelectedDevs] = useState([]);

  const managers = teamMembers.filter((m) => m.role === "admin" || m.role === "manager");
  const developers = teamMembers.filter((m) => m.role === "developer");

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(projectSchema),
  });

  useEffect(() => {
    if (isOpen) {
      reset(
        initialProject
          ? {
              name: initialProject.name || "",
              client: initialProject.client?._id || initialProject.client || "",
              projectType: initialProject.projectType || "Web Application",
              startDate: toInputDate(initialProject.startDate),
              deadline: toInputDate(initialProject.deadline),
              budget: initialProject.budget || 0,
              manager: initialProject.manager?._id || initialProject.manager || "",
              status: initialProject.status || "Planning",
              progress: initialProject.progress || 0,
              description: initialProject.description || "",
            }
          : {
              name: "",
              client: clients[0]?._id || "",
              projectType: "Web Application",
              startDate: toInputDate(new Date()),
              deadline: toInputDate(new Date(Date.now() + 45 * 24 * 60 * 60 * 1000)),
              budget: 20000,
              manager: managers[0]?._id || "",
              status: "Planning",
              progress: 0,
              description: "",
            }
      );
      setSelectedDevs((initialProject?.developers || []).map((d) => d._id || d));
    }
  }, [isOpen, initialProject, reset, clients, teamMembers]);

  const toggleDeveloper = (devId) => {
    setSelectedDevs((prev) => (prev.includes(devId) ? prev.filter((id) => id !== devId) : [...prev, devId]));
  };

  const submitForm = async (values) => {
    const ok = await onSave({ ...values, developers: selectedDevs }, initialProject?._id);
    if (ok) onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" title={initialProject ? "Edit Project" : "Create New Project"} description="Define scope, budget, target deadline, and delivery team.">
      <form onSubmit={handleSubmit(submitForm)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Project Name" placeholder="e.g., Customer Billing Portal" error={errors.name?.message} {...register("name")} />
          <Select label="Client" options={clients.map((c) => ({ value: c._id, label: c.companyName }))} error={errors.client?.message} {...register("client")} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select label="Project Type" options={PROJECT_TYPES.map((t) => ({ value: t, label: t }))} error={errors.projectType?.message} {...register("projectType")} />
          <Input label="Budget (USD)" type="number" error={errors.budget?.message} {...register("budget")} />
          <Select label="Project Manager" options={managers.map((m) => ({ value: m._id, label: m.name }))} error={errors.manager?.message} {...register("manager")} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <Input label="Start Date" type="date" error={errors.startDate?.message} {...register("startDate")} />
          <Input label="Deadline" type="date" error={errors.deadline?.message} {...register("deadline")} />
          <Select label="Status" options={PROJECT_STATUSES.map((s) => ({ value: s, label: s }))} error={errors.status?.message} {...register("status")} />
          <Input label="Progress (%)" type="number" min="0" max="100" error={errors.progress?.message} {...register("progress")} />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-slate-700">Assigned Developers</label>
          <div className="flex flex-wrap gap-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
            {developers.map((dev) => {
              const active = selectedDevs.includes(dev._id);
              return (
                <button
                  key={dev._id}
                  type="button"
                  onClick={() => toggleDeveloper(dev._id)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
                  }`}
                >
                  {dev.name}
                </button>
              );
            })}
          </div>
        </div>

        <Textarea label="Project Scope & Description" rows={3} error={errors.description?.message} {...register("description")} />

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>{initialProject ? "Save Project" : "Create Project"}</Button>
        </div>
      </form>
    </Modal>
  );
}

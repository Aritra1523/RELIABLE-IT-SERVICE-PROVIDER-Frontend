"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { toInputDate } from "@/lib/utils";

export const TASK_STATUSES = ["To Do", "In Progress", "In Review", "Completed"];
export const TASK_PRIORITIES = ["Low", "Medium", "High", "Urgent"];

const taskSchema = z.object({
  title: z.string().min(3, "Task title is required"),
  project: z.string().min(1, "Select a project"),
  assignee: z.string().min(1, "Assign a team member"),
  priority: z.enum(TASK_PRIORITIES),
  status: z.enum(TASK_STATUSES),
  dueDate: z.string().min(1, "Due date is required"),
  description: z.string().optional(),
});

export function TaskFormModal({ isOpen, onClose, initialTask, projects = [], teamMembers = [], onSave }) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(taskSchema),
  });

  useEffect(() => {
    if (isOpen) {
      reset(
        initialTask
          ? {
              title: initialTask.title || "",
              project: initialTask.project?._id || initialTask.project || "",
              assignee: initialTask.assignee?._id || initialTask.assignee || "",
              priority: initialTask.priority || "Medium",
              status: initialTask.status || "To Do",
              dueDate: toInputDate(initialTask.dueDate),
              description: initialTask.description || "",
            }
          : {
              title: "",
              project: projects[0]?._id || "",
              assignee: teamMembers[0]?._id || "",
              priority: "Medium",
              status: "To Do",
              dueDate: toInputDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
              description: "",
            }
      );
    }
  }, [isOpen, initialTask, reset, projects, teamMembers]);

  const submitForm = async (values) => {
    const ok = await onSave(values, initialTask?._id);
    if (ok) onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" title={initialTask ? "Edit Task" : "Create Task"} description="Assign deliverables with clear priorities and deadlines.">
      <form onSubmit={handleSubmit(submitForm)} className="space-y-4">
        <Input label="Task Title" placeholder="e.g., Implement webhook signature validation" error={errors.title?.message} {...register("title")} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Project" options={projects.map((p) => ({ value: p._id, label: p.name }))} error={errors.project?.message} {...register("project")} />
          <Select label="Assignee" options={teamMembers.map((m) => ({ value: m._id, label: m.name }))} error={errors.assignee?.message} {...register("assignee")} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select label="Priority" options={TASK_PRIORITIES.map((p) => ({ value: p, label: p }))} error={errors.priority?.message} {...register("priority")} />
          <Select label="Status" options={TASK_STATUSES.map((s) => ({ value: s, label: s }))} error={errors.status?.message} {...register("status")} />
          <Input label="Due Date" type="date" error={errors.dueDate?.message} {...register("dueDate")} />
        </div>
        <Textarea label="Description & Acceptance Criteria" rows={3} error={errors.description?.message} {...register("description")} />
        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>{initialTask ? "Save Task" : "Create Task"}</Button>
        </div>
      </form>
    </Modal>
  );
}

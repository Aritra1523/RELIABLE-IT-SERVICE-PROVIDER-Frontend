"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { ArrowLeft, Calendar, CheckCircle2, Clock, Circle, Plus, Eye, EyeOff, Trash2 } from "lucide-react";
import { projectService } from "@/services/projectService";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input, Select } from "@/components/ui/FormFields";
import { ErrorState, Skeleton } from "@/components/ui/FeedbackStates";

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const user = useSelector((state) => state.auth.user);
  const canManage = user?.role === "admin" || user?.role === "manager";

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [addOpen, setAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newStatus, setNewStatus] = useState("Pending");

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await projectService.getById(id);
      setProject(data);
    } catch (err) {
      setError(err?.message || "Unable to load project details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const updateMilestone = async (milestoneId, patch) => {
    try {
      const { milestone, progress } = await projectService.updateMilestone(id, milestoneId, patch);
      setProject((prev) => ({
        ...prev,
        progress: progress !== null ? progress : prev.progress,
        milestones: prev.milestones.map((m) => (m._id === milestoneId ? milestone : m)),
      }));
      toast.success("Milestone updated");
    } catch (err) {
      toast.error(err?.message || "Failed to update milestone");
    }
  };

  const handleDeleteMilestone = async (milestoneId) => {
    try {
      const { progress } = await projectService.deleteMilestone(id, milestoneId);
      setProject((prev) => ({
        ...prev,
        progress: progress !== null ? progress : prev.progress,
        milestones: prev.milestones.filter((m) => m._id !== milestoneId),
      }));
      toast.success("Milestone deleted");
    } catch (err) {
      toast.error(err?.message || "Failed to delete milestone");
    }
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDate) {
      toast.error("Enter a milestone title and target date");
      return;
    }
    try {
      const { milestone, progress } = await projectService.createMilestone(id, {
        title: newTitle.trim(),
        dueDate: newDate,
        status: newStatus,
        order: (project?.milestones?.length || 0) + 1,
        clientVisible: true,
      });
      setProject((prev) => ({
        ...prev,
        progress: progress !== null ? progress : prev.progress,
        milestones: [...(prev.milestones || []), milestone],
      }));
      setNewTitle("");
      setNewDate("");
      setNewStatus("Pending");
      setAddOpen(false);
      toast.success("Milestone added");
    } catch (err) {
      toast.error(err?.message || "Failed to add milestone");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (error || !project) {
    return <ErrorState message={error} onRetry={loadProject} />;
  }

  const milestones = project.milestones || [];
  const tasks = project.tasks || [];
  const completedCount = milestones.filter((m) => m.status === "Completed").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/projects" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{project.name}</h1>
            <Badge status={project.status} dot>{project.status}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Client: <span className="font-medium text-slate-700">{project.client?.companyName}</span> · {project.projectType}
          </p>
        </div>
        {canManage && (
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" /> Add Milestone
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card><CardContent className="p-4"><p className="text-xs font-medium text-slate-500">Budget</p><p className="mt-1 text-lg font-semibold text-slate-900">{formatCurrency(project.budget)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs font-medium text-slate-500">Target Deadline</p><p className="mt-1 text-lg font-semibold text-slate-900">{formatDate(project.deadline)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs font-medium text-slate-500">Milestones Completed</p><p className="mt-1 text-lg font-semibold text-slate-900">{completedCount} / {milestones.length}</p></CardContent></Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500">Overall Progress</p>
            <div className="mt-1.5 flex items-center gap-2.5">
              <span className="text-lg font-semibold text-slate-900">{project.progress}%</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${project.progress}%` }} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <div>
              <CardTitle>Project Milestones Timeline</CardTitle>
              <CardDescription>Completing milestones automatically recalculates project progress and notifies clients</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {milestones.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">No milestones created yet.</p>
            ) : (
              <ol className="relative ml-3 space-y-4 border-l border-slate-200 pl-6">
                {milestones.map((m) => (
                  <li key={m._id} className="relative">
                    <span className="absolute -left-[33px] top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white ring-4 ring-white">
                      {m.status === "Completed" ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : m.status === "In Progress" ? (
                        <Clock className="h-4 w-4 text-brand-600" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-300" />
                      )}
                    </span>
                    <div className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{m.title}</p>
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                          <Calendar className="h-3.5 w-3.5" /> Due {formatDate(m.dueDate)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {canManage ? (
                          <>
                            <button
                              type="button"
                              onClick={() => updateMilestone(m._id, { clientVisible: !m.clientVisible })}
                              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
                                m.clientVisible ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-50 text-slate-500"
                              }`}
                            >
                              {m.clientVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                              {m.clientVisible ? "Client Visible" : "Internal"}
                            </button>
                            <select
                              value={m.status}
                              onChange={(e) => updateMilestone(m._id, { status: e.target.value })}
                              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-brand-600 focus:outline-none"
                            >
                              <option value="Pending">Pending</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Completed">Completed</option>
                            </select>
                            <button type="button" onClick={() => handleDeleteMilestone(m._id)} aria-label="Delete milestone" className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : (
                          <Badge status={m.status}>{m.status}</Badge>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-4">
          <Card>
            <CardHeader><CardTitle>Delivery Team</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-medium uppercase text-slate-400">Project Manager</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{project.manager?.name || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-slate-400">Assigned Developers</p>
                <div className="mt-2 space-y-2">
                  {(project.developers || []).map((dev) => (
                    <div key={dev._id} className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-[11px] font-semibold text-white">
                        {getInitials(dev.name)}
                      </span>
                      <span className="text-sm text-slate-700">{dev.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Linked Tasks ({tasks.length})</CardTitle>
              <Link href="/tasks" className="text-xs font-medium text-brand-600 hover:text-brand-700">Open Board</Link>
            </CardHeader>
            <div className="divide-y divide-slate-100">
              {tasks.length === 0 ? (
                <p className="p-5 text-xs text-slate-500">No tasks assigned yet.</p>
              ) : (
                tasks.map((task) => (
                  <div key={task._id} className="px-5 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-medium text-slate-900">{task.title}</p>
                      <Badge status={task.status}>{task.status}</Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">{task.assignee?.name} · Due {formatDate(task.dueDate)}</p>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} size="sm" title="Add Project Milestone">
        <form onSubmit={handleAddMilestone} className="space-y-4">
          <Input label="Milestone Title" placeholder="e.g., Security Audit & Penetration Testing" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
          <Input label="Target Date" type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
          <Select label="Initial Status" value={newStatus} onChange={(e) => setNewStatus(e.target.value)} options={[{ value: "Pending", label: "Pending" }, { value: "In Progress", label: "In Progress" }, { value: "Completed", label: "Completed" }]} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit">Add Milestone</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

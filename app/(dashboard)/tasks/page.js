"use client";

import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { Plus, Search, Calendar, MessageSquare, Pencil, Trash2, Send } from "lucide-react";
import { taskService } from "@/services/taskService";
import { projectService } from "@/services/projectService";
import { teamService } from "@/services/teamService";
import { useDebounce } from "@/hooks/useDebounce";
import { formatDate, getInitials } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorState, TableSkeleton } from "@/components/ui/FeedbackStates";
import { TaskFormModal, TASK_STATUSES, TASK_PRIORITIES } from "@/components/tasks/TaskFormModal";

export default function TasksPage() {
  const user = useSelector((state) => state.auth.user);
  const canCreateOrDelete = user?.role === "admin" || user?.role === "manager";

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [projectFilter, setProjectFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [draggedTaskId, setDraggedTaskId] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  const [activeCommentTask, setActiveCommentTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentInput, setCommentInput] = useState("");

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await taskService.list({
        search: debouncedSearch || undefined,
        projectId: projectFilter !== "All" ? projectFilter : undefined,
        priority: priorityFilter !== "All" ? priorityFilter : undefined,
      });
      setTasks(res.tasks || []);
    } catch (err) {
      setError(err?.message || "Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, projectFilter, priorityFilter]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    projectService.list({ limit: 100 }).then((r) => setProjects(r.projects || [])).catch(() => {});
    if (canCreateOrDelete) {
      teamService.list().then(setTeamMembers).catch(() => {});
    }
  }, [canCreateOrDelete]);

  const openComments = async (task) => {
    setActiveCommentTask(task);
    setCommentsLoading(true);
    try {
      const data = await taskService.listComments(task._id);
      setComments(data || []);
    } catch (err) {
      toast.error(err?.message || "Could not load comments");
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleSaveTask = async (values, id) => {
    try {
      if (id) {
        await taskService.update(id, values);
        toast.success("Task updated");
      } else {
        await taskService.create(values);
        toast.success("Task created");
      }
      setEditingTask(null);
      fetchTasks();
      return true;
    } catch (err) {
      toast.error(err?.message || "Failed to save task");
      return false;
    }
  };

  const handleMoveStatus = async (taskId, nextStatus) => {
    const previous = [...tasks];
    setTasks((prev) => prev.map((t) => (t._id === taskId ? { ...t, status: nextStatus } : t)));
    try {
      await taskService.updateStatus(taskId, nextStatus);
      toast.success(`Task moved to ${nextStatus}`);
    } catch (err) {
      setTasks(previous);
      toast.error(err?.message || "Permission denied or failed to update status");
    }
  };

  const handleDeleteTask = async () => {
    if (!deletingTask) return;
    try {
      await taskService.remove(deletingTask._id);
      toast.success("Task deleted");
      setDeletingTask(null);
      fetchTasks();
    } catch (err) {
      toast.error(err?.message || "Failed to delete task");
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentInput.trim() || !activeCommentTask) return;
    try {
      const created = await taskService.addComment(activeCommentTask._id, commentInput.trim());
      setComments((prev) => [...prev, created]);
      setTasks((prev) =>
        prev.map((t) =>
          t._id === activeCommentTask._id ? { ...t, commentsCount: (t.commentsCount || 0) + 1 } : t
        )
      );
      setCommentInput("");
      toast.success("Work update posted");
    } catch (err) {
      toast.error(err?.message || "Failed to post update");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Task Board</h1>
          <p className="mt-1 text-sm text-slate-500">
            Drag tasks across workflow columns or post progress updates directly to MongoDB.
          </p>
        </div>
        {canCreateOrDelete && (
          <Button size="sm" onClick={() => { setEditingTask(null); setFormOpen(true); }}>
            <Plus className="h-4 w-4" /> New Task
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
        <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none">
          <option value="All">All Projects</option>
          {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none">
          <option value="All">All Priorities</option>
          {TASK_PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
        </select>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchTasks} />
      ) : loading ? (
        <Card><TableSkeleton rows={6} columns={4} /></Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {TASK_STATUSES.map((status) => {
            const columnTasks = tasks.filter((t) => t.status === status);
            return (
              <div
                key={status}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedTaskId) {
                    handleMoveStatus(draggedTaskId, status);
                    setDraggedTaskId(null);
                  }
                }}
                className="flex min-h-[420px] flex-col rounded-xl border border-slate-200 bg-slate-100/70 p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <Badge status={status} dot>{status}</Badge>
                  <span className="text-xs font-semibold text-slate-500">{columnTasks.length}</span>
                </div>

                <div className="space-y-3">
                  {columnTasks.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-300 px-3 py-8 text-center text-xs text-slate-400">
                      Drop task here
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <div
                        key={task._id}
                        draggable
                        onDragStart={() => setDraggedTaskId(task._id)}
                        className="cursor-grab rounded-lg border border-slate-200 bg-white p-3.5 shadow-card transition-shadow hover:shadow-card-hover active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <Badge status={task.priority}>{task.priority}</Badge>
                          {canCreateOrDelete && (
                            <div className="flex items-center gap-0.5">
                              <button type="button" onClick={() => { setEditingTask(task); setFormOpen(true); }} aria-label="Edit task" className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button type="button" onClick={() => setDeletingTask(task)} aria-label="Delete task" className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        <p className="mt-2 text-sm font-semibold text-slate-900">{task.title}</p>
                        <p className="mt-1 line-clamp-1 text-xs text-slate-500">{task.project?.name}</p>

                        <div className="mt-3">
                          <select
                            aria-label="Update task status"
                            value={task.status}
                            onChange={(e) => handleMoveStatus(task._id, e.target.value)}
                            className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 focus:border-brand-600 focus:outline-none"
                          >
                            {TASK_STATUSES.map((st) => <option key={st} value={st}>Status: {st}</option>)}
                          </select>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                          <div className="flex items-center gap-1.5">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-[9px] font-semibold text-white">
                              {getInitials(task.assignee?.name || "")}
                            </span>
                            <span className="max-w-[90px] truncate">{task.assignee?.name}</span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" /> {formatDate(task.dueDate)}</span>
                            <button type="button" onClick={() => openComments(task)} className="inline-flex items-center gap-1 font-medium text-brand-600 hover:text-brand-700">
                              <MessageSquare className="h-3.5 w-3.5" /> {task.commentsCount || 0}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={Boolean(activeCommentTask)} onClose={() => setActiveCommentTask(null)} title={activeCommentTask?.title || "Task Updates"} description={activeCommentTask?.project?.name}>
        {activeCommentTask && (
          <div className="space-y-4">
            <p className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
              {activeCommentTask.description || "No description provided."}
            </p>
            <div className="max-h-60 space-y-2.5 overflow-y-auto pr-1">
              {commentsLoading ? (
                <p className="text-xs text-slate-400">Loading work updates...</p>
              ) : comments.length === 0 ? (
                <p className="text-xs text-slate-400">No work updates posted yet.</p>
              ) : (
                comments.map((cm) => (
                  <div key={cm._id} className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">{cm.author?.name || "Team Member"}</span>
                      <span className="text-[11px] text-slate-400">{formatDate(cm.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-slate-600">{cm.content}</p>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleAddComment} className="flex gap-2 pt-2">
              <input type="text" value={commentInput} onChange={(e) => setCommentInput(e.target.value)} placeholder="Write a work update or blocker..." className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none" />
              <Button type="submit" size="sm"><Send className="h-3.5 w-3.5" /> Post</Button>
            </form>
          </div>
        )}
      </Modal>

      <TaskFormModal isOpen={formOpen} onClose={() => setFormOpen(false)} initialTask={editingTask} projects={projects} teamMembers={teamMembers} onSave={handleSaveTask} />
      <ConfirmDialog isOpen={Boolean(deletingTask)} onClose={() => setDeletingTask(null)} onConfirm={handleDeleteTask} title="Delete Task" message={`Remove task "${deletingTask?.title}" permanently?`} />
    </div>
  );
}

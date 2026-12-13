"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { Plus, Search, LayoutGrid, Table as TableIcon, Calendar, FolderKanban, Pencil, Trash2, Eye, Users } from "lucide-react";
import { projectService } from "@/services/projectService";
import { clientService } from "@/services/clientService";
import { teamService } from "@/services/teamService";
import { useDebounce } from "@/hooks/useDebounce";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/ui/FeedbackStates";
import { ProjectFormModal, PROJECT_STATUSES } from "@/components/projects/ProjectFormModal";

function ProjectsPageContent() {
  const searchParams = useSearchParams();
  const user = useSelector((state) => state.auth.user);
  const canManage = user?.role === "admin" || user?.role === "manager";
  const isAdmin = user?.role === "admin";

  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [viewMode, setViewMode] = useState("cards");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState("All");

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await projectService.list({
        search: debouncedSearch || undefined,
        status: statusFilter !== "All" ? statusFilter : undefined,
        limit: 50,
      });
      setProjects(res.projects || []);
    } catch (err) {
      setError(err?.message || "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    if (canManage) {
      clientService.list({ limit: 100 }).then((r) => setClients(r.clients || [])).catch(() => {});
      teamService.list().then(setTeamMembers).catch(() => {});
    }
  }, [canManage]);

  const handleSaveProject = async (values, id) => {
    try {
      if (id) {
        await projectService.update(id, values);
        toast.success("Project updated");
      } else {
        await projectService.create(values);
        toast.success("Project created");
      }
      setEditingProject(null);
      fetchProjects();
      return true;
    } catch (err) {
      toast.error(err?.message || "Failed to save project");
      return false;
    }
  };

  const handleDelete = async () => {
    if (!deletingProject) return;
    try {
      await projectService.remove(deletingProject._id);
      toast.success(`Deleted ${deletingProject.name}`);
      setDeletingProject(null);
      fetchProjects();
    } catch (err) {
      toast.error(err?.message || "Failed to delete project");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Projects</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track active engagements, budgets, assigned developers, and delivery milestones.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button type="button" onClick={() => setViewMode("cards")} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${viewMode === "cards" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"}`}>
              <LayoutGrid className="h-3.5 w-3.5" /> Cards
            </button>
            <button type="button" onClick={() => setViewMode("table")} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${viewMode === "table" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"}`}>
              <TableIcon className="h-3.5 w-3.5" /> Table
            </button>
          </div>
          {canManage && (
            <Button size="sm" onClick={() => { setEditingProject(null); setFormOpen(true); }}>
              <Plus className="h-4 w-4" /> New Project
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none">
          <option value="All">All Statuses</option>
          {PROJECT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchProjects} />
      ) : loading ? (
        <Card><TableSkeleton rows={5} columns={5} /></Card>
      ) : projects.length === 0 ? (
        <Card>
          <EmptyState icon={FolderKanban} title="No projects found" description="No projects match your current filter or assignment." actionLabel={canManage ? "New Project" : undefined} onAction={canManage ? () => setFormOpen(true) : undefined} />
        </Card>
      ) : viewMode === "cards" ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {projects.map((project) => (
            <Card key={project._id} className="flex flex-col transition-shadow hover:shadow-card-hover">
              <CardContent className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link href={`/projects/${project._id}`} className="text-base font-semibold text-slate-900 hover:text-brand-600">
                      {project.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {project.client?.companyName || "Client"} · {project.projectType}
                    </p>
                  </div>
                  <Badge status={project.status} dot>{project.status}</Badge>
                </div>

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">{project.description}</p>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">Completion</span>
                    <span className="font-semibold text-slate-900">{project.progress}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${project.progress}%` }} />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" /> Due {formatDate(project.deadline)}
                    </span>
                    {canManage && <span className="font-semibold text-slate-800">{formatCurrency(project.budget)}</span>}
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-1.5">
                      {(project.developers || []).map((dev) => (
                        <span key={dev._id} title={dev.name} className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-slate-800 text-[10px] font-semibold text-white">
                          {getInitials(dev.name)}
                        </span>
                      ))}
                    </div>
                    <Link href={`/projects/${project._id}`}><Button variant="secondary" size="sm">Details</Button></Link>
                    {canManage && (
                      <button type="button" onClick={() => { setEditingProject(project); setFormOpen(true); }} aria-label="Edit project" className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {isAdmin && (
                      <button type="button" onClick={() => setDeletingProject(project)} aria-label="Delete project" className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Project & Client</th>
                  <th className="px-5 py-3">Manager & Team</th>
                  <th className="px-5 py-3">Deadline</th>
                  {canManage && <th className="px-5 py-3">Budget</th>}
                  <th className="px-5 py-3">Progress</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.map((project) => (
                  <tr key={project._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <Link href={`/projects/${project._id}`} className="font-semibold text-slate-900 hover:text-brand-600">{project.name}</Link>
                      <p className="text-xs text-slate-500">{project.client?.companyName}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{project.manager?.name}</p>
                      <p className="inline-flex items-center gap-1 text-slate-500"><Users className="h-3 w-3" /> {project.developers?.length || 0} developers</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{formatDate(project.deadline)}</td>
                    {canManage && <td className="px-5 py-3.5 font-medium text-slate-900">{formatCurrency(project.budget)}</td>}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-brand-600" style={{ width: `${project.progress}%` }} />
                        </div>
                        <span className="text-xs font-medium text-slate-700">{project.progress}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5"><Badge status={project.status}>{project.status}</Badge></td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link href={`/projects/${project._id}`}><Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button></Link>
                        {canManage && <Button variant="ghost" size="icon" onClick={() => { setEditingProject(project); setFormOpen(true); }}><Pencil className="h-4 w-4" /></Button>}
                        {isAdmin && <Button variant="ghost" size="icon" onClick={() => setDeletingProject(project)}><Trash2 className="h-4 w-4 text-rose-600" /></Button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ProjectFormModal isOpen={formOpen} onClose={() => setFormOpen(false)} initialProject={editingProject} clients={clients} teamMembers={teamMembers} onSave={handleSaveProject} />
      <ConfirmDialog isOpen={Boolean(deletingProject)} onClose={() => setDeletingProject(null)} onConfirm={handleDelete} title="Delete Project" message={`Delete "${deletingProject?.name}" and all linked milestones and tasks?`} />
    </div>
  );
}


export default function ProjectsPage() {
  return (
    <Suspense fallback={<Card><TableSkeleton rows={5} columns={5} /></Card>}>
      <ProjectsPageContent />
    </Suspense>
  );
}

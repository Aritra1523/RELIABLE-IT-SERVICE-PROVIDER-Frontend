"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { Plus, Search, Pencil, Power, Mail, Phone, Users } from "lucide-react";
import { teamService } from "@/services/teamService";
import { useDebounce } from "@/hooks/useDebounce";
import { formatDate, getInitials } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/ui/FeedbackStates";
import { EmployeeFormModal } from "@/components/team/EmployeeFormModal";

export default function TeamPage() {
  const user = useSelector((state) => state.auth.user);
  const isAdmin = user?.role === "admin";

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [deptFilter, setDeptFilter] = useState("All");

  const [formOpen, setFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);

  const fetchTeam = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await teamService.list({
        search: debouncedSearch || undefined,
        department: deptFilter !== "All" ? deptFilter : undefined,
      });
      setMembers(list || []);
    } catch (err) {
      setError(err?.message || "Failed to load team directory.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, deptFilter]);

  useEffect(() => {
    fetchTeam();
  }, [fetchTeam]);

  const departments = useMemo(() => ["Leadership", "Delivery", "Engineering", "Design", "Sales & CRM", "QA & DevOps"], []);

  const handleSaveMember = async (values, id) => {
    try {
      if (id) {
        await teamService.update(id, values);
        toast.success("Employee profile updated");
      } else {
        await teamService.create(values);
        toast.success("Team member added");
      }
      setEditingMember(null);
      fetchTeam();
      return true;
    } catch (err) {
      toast.error(err?.message || "Failed to save team member");
      return false;
    }
  };

  const toggleAccountStatus = async (member) => {
    try {
      const updated = await teamService.toggleStatus(member._id);
      setMembers((prev) => prev.map((m) => (m._id === updated._id ? { ...m, status: updated.status } : m)));
      toast.success(`${member.name}'s account is now ${updated.status}`);
    } catch (err) {
      toast.error(err?.message || "Failed to change account status");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Team & Workload</h1>
          <p className="mt-1 text-sm text-slate-500">Manage agency staff, role permissions, departments, and real delivery capacity.</p>
        </div>
        {isAdmin && (
          <Button size="sm" onClick={() => { setEditingMember(null); setFormOpen(true); }}>
            <Plus className="h-4 w-4" /> Add Employee
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email, designation..." className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20" />
        </div>
        <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none">
          <option value="All">All Departments</option>
          {departments.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
        </select>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchTeam} />
      ) : loading ? (
        <Card><TableSkeleton rows={6} columns={4} /></Card>
      ) : members.length === 0 ? (
        <Card><EmptyState icon={Users} title="No team members found" /></Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {members.map((member) => (
            <Card key={member._id} className="transition-shadow hover:shadow-card-hover">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                      {getInitials(member.name)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{member.name}</p>
                      <p className="text-xs text-slate-500">{member.designation}</p>
                    </div>
                  </div>
                  <Badge status={member.status} dot>{member.status}</Badge>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Badge status={member.role} className="capitalize">{member.role}</Badge>
                  <Badge tone="neutral">{member.department}</Badge>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-2 truncate"><Mail className="h-3.5 w-3.5 text-slate-400" /> {member.email}</p>
                  <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-slate-400" /> {member.phone || "—"}</p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3 text-center">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{member.workload?.assignedProjects || 0}</p>
                    <p className="text-[11px] text-slate-500">Active Projects</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{member.workload?.openTasks || 0}</p>
                    <p className="text-[11px] text-slate-500">Open Tasks</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>Joined {formatDate(member.joiningDate)}</span>
                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" onClick={() => { setEditingMember(member); setFormOpen(true); }} aria-label="Edit">
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => toggleAccountStatus(member)} aria-label="Toggle active status" title={member.status === "Active" ? "Deactivate" : "Activate"}>
                        <Power className={`h-3.5 w-3.5 ${member.status === "Active" ? "text-emerald-600" : "text-slate-400"}`} />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <EmployeeFormModal isOpen={formOpen} onClose={() => setFormOpen(false)} initialEmployee={editingMember} onSave={handleSaveMember} />
    </div>
  );
}

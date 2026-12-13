"use client";

import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import {
  Plus,
  Search,
  LayoutGrid,
  Table as TableIcon,
  Calendar,
  Pencil,
  Trash2,
  ArrowRightLeft,
  Building2,
  MessageSquare,
  Send,
} from "lucide-react";
import { leadService } from "@/services/leadService";
import { teamService } from "@/services/teamService";
import { useDebounce } from "@/hooks/useDebounce";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/ui/FeedbackStates";
import { Pagination } from "@/components/ui/Pagination";
import { LeadFormModal, LEAD_STAGES } from "@/components/leads/LeadFormModal";
import { ConvertLeadModal } from "@/components/leads/ConvertLeadModal";

export default function LeadsPage() {
  const user = useSelector((state) => state.auth.user);
  const isAdmin = user?.role === "admin";

  const [leads, setLeads] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, totalItems: 0, limit: 50 });
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [viewMode, setViewMode] = useState("kanban");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [convertingLead, setConvertingLead] = useState(null);
  const [deletingLead, setDeletingLead] = useState(null);
  const [notesLead, setNotesLead] = useState(null);
  const [noteText, setNoteText] = useState("");
  const [draggedLeadId, setDraggedLeadId] = useState(null);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const limit = viewMode === "kanban" ? 100 : 10;
      const res = await leadService.list({
        search: debouncedSearch || undefined,
        status: statusFilter !== "All" ? statusFilter : undefined,
        page: viewMode === "kanban" ? 1 : page,
        limit,
      });
      setLeads(res.leads || []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      setError(err?.message || "Failed to load leads.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, page, viewMode]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useEffect(() => {
    teamService.list().then(setTeamMembers).catch(() => {});
  }, []);

  const totalPipelineValue = leads
    .filter((l) => l.status !== "Lost")
    .reduce((sum, l) => sum + Number(l.budget || 0), 0);
  const convertedCount = leads.filter((l) => l.status === "Converted").length;
  const conversionRate = leads.length ? Math.round((convertedCount / leads.length) * 100) : 0;

  const handleSaveLead = async (values, id) => {
    try {
      if (id) {
        await leadService.update(id, values);
        toast.success("Lead updated");
      } else {
        await leadService.create(values);
        toast.success("Lead created");
      }
      setEditingLead(null);
      fetchLeads();
      return true;
    } catch (err) {
      toast.error(err?.message || "Failed to save lead");
      return false;
    }
  };

  const handleStatusChange = async (leadId, newStatus) => {
    const previous = [...leads];
    setLeads((prev) => prev.map((l) => (l._id === leadId ? { ...l, status: newStatus } : l)));
    try {
      await leadService.update(leadId, { status: newStatus });
      toast.success(`Lead moved to ${newStatus}`);
    } catch (err) {
      setLeads(previous);
      toast.error(err?.message || "Failed to update lead stage");
    }
  };

  const handleConvertLead = async (lead, options) => {
    try {
      const result = await leadService.convert(lead._id, options);
      toast.success(
        result.project
          ? `${lead.company} converted to Client & project "${result.project.name}" created`
          : `${lead.company} converted to Client record`
      );
      fetchLeads();
      return true;
    } catch (err) {
      toast.error(err?.message || "Lead conversion failed");
      return false;
    }
  };

  const handleDeleteLead = async () => {
    if (!deletingLead) return;
    try {
      await leadService.remove(deletingLead._id);
      toast.success(`Removed lead ${deletingLead.name}`);
      setDeletingLead(null);
      fetchLeads();
    } catch (err) {
      toast.error(err?.message || "Failed to delete lead");
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim() || !notesLead) return;
    try {
      const updated = await leadService.addNote(notesLead._id, noteText.trim());
      setNotesLead(updated);
      setLeads((prev) => prev.map((l) => (l._id === updated._id ? updated : l)));
      setNoteText("");
      toast.success("Note added");
    } catch (err) {
      toast.error(err?.message || "Failed to add note");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Leads & CRM Pipeline</h1>
          <p className="mt-1 text-sm text-slate-500">
            Qualify enquiries, log follow-up notes, and convert deals into active clients.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                viewMode === "kanban" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Kanban
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("table");
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                viewMode === "table" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <TableIcon className="h-3.5 w-3.5" /> Table
            </button>
          </div>

          <Button size="sm" onClick={() => { setEditingLead(null); setFormOpen(true); }}>
            <Plus className="h-4 w-4" /> Add Lead
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total Leads", value: meta.totalItems || leads.length },
          { label: "Active Pipeline Value", value: formatCurrency(totalPipelineValue) },
          { label: "Converted Clients", value: convertedCount },
          { label: "Conversion Rate", value: `${conversionRate}%` },
        ].map((metric) => (
          <Card key={metric.label}>
            <CardContent className="p-4">
              <p className="text-xs font-medium text-slate-500">{metric.label}</p>
              <p className="mt-1.5 text-xl font-semibold text-slate-900">{metric.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search leads, companies, services..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none"
        >
          <option value="All">All Stages</option>
          {LEAD_STAGES.map((stage) => <option key={stage} value={stage}>{stage}</option>)}
        </select>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchLeads} />
      ) : loading ? (
        <Card><TableSkeleton rows={6} columns={6} /></Card>
      ) : viewMode === "kanban" ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {LEAD_STAGES.map((stage) => {
            const stageLeads = leads.filter((l) => l.status === stage);
            const stageTotal = stageLeads.reduce((s, l) => s + Number(l.budget || 0), 0);
            return (
              <div
                key={stage}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedLeadId) {
                    handleStatusChange(draggedLeadId, stage);
                    setDraggedLeadId(null);
                  }
                }}
                className="flex w-72 shrink-0 flex-col rounded-xl border border-slate-200 bg-slate-100/70 p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <Badge status={stage} dot>{stage}</Badge>
                    <span className="text-xs font-medium text-slate-500">{stageLeads.length}</span>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">{formatCurrency(stageTotal)}</span>
                </div>

                <div className="space-y-2.5">
                  {stageLeads.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-400">
                      Drop lead here
                    </div>
                  ) : (
                    stageLeads.map((lead) => (
                      <div
                        key={lead._id}
                        draggable
                        onDragStart={() => setDraggedLeadId(lead._id)}
                        className="cursor-grab rounded-lg border border-slate-200 bg-white p-3.5 shadow-card transition-shadow hover:shadow-card-hover active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{lead.company}</p>
                            <p className="text-xs text-slate-500">{lead.name}</p>
                          </div>
                          <span className="text-xs font-semibold text-brand-700">{formatCurrency(lead.budget)}</span>
                        </div>
                        <p className="mt-2 text-xs text-slate-600">{lead.requiredService}</p>
                        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" /> {formatDate(lead.followUpDate)}
                          </span>
                          <span>{lead.assignedTo?.name || "Unassigned"}</span>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => setNotesLead(lead)} aria-label="Lead notes" className="inline-flex items-center gap-0.5 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                              <MessageSquare className="h-3.5 w-3.5" />
                              <span className="text-[10px]">{lead.notes?.length || 0}</span>
                            </button>
                            <button type="button" onClick={() => { setEditingLead(lead); setFormOpen(true); }} aria-label="Edit lead" className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            {isAdmin && (
                              <button type="button" onClick={() => setDeletingLead(lead)} aria-label="Delete lead" className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          {lead.status !== "Converted" && lead.status !== "Lost" && (
                            <button
                              type="button"
                              onClick={() => setConvertingLead(lead)}
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100"
                            >
                              <ArrowRightLeft className="h-3 w-3" /> Convert
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card className="overflow-hidden">
          {leads.length === 0 ? (
            <EmptyState icon={Building2} title="No matching leads" actionLabel="Add Lead" onAction={() => { setEditingLead(null); setFormOpen(true); }} />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Lead / Company</th>
                      <th className="px-5 py-3">Service</th>
                      <th className="px-5 py-3">Budget</th>
                      <th className="px-5 py-3">Owner</th>
                      <th className="px-5 py-3">Follow-Up</th>
                      <th className="px-5 py-3">Stage</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leads.map((lead) => (
                      <tr key={lead._id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-slate-900">{lead.name}</p>
                          <p className="text-xs text-slate-500">{lead.company} · {lead.source}</p>
                        </td>
                        <td className="px-5 py-3.5 text-slate-700">{lead.requiredService}</td>
                        <td className="px-5 py-3.5 font-medium text-slate-900">{formatCurrency(lead.budget)}</td>
                        <td className="px-5 py-3.5 text-slate-600">{lead.assignedTo?.name || "Unassigned"}</td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">{formatDate(lead.followUpDate)}</td>
                        <td className="px-5 py-3.5"><Badge status={lead.status} dot>{lead.status}</Badge></td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {lead.status !== "Converted" && lead.status !== "Lost" && (
                              <Button variant="secondary" size="sm" onClick={() => setConvertingLead(lead)}>Convert</Button>
                            )}
                            <Button variant="ghost" size="icon" onClick={() => setNotesLead(lead)} aria-label="Notes"><MessageSquare className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => { setEditingLead(lead); setFormOpen(true); }} aria-label="Edit"><Pencil className="h-4 w-4" /></Button>
                            {isAdmin && (
                              <Button variant="ghost" size="icon" onClick={() => setDeletingLead(lead)} aria-label="Delete"><Trash2 className="h-4 w-4 text-rose-600" /></Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={meta.page} totalPages={meta.totalPages} totalItems={meta.totalItems} pageSize={meta.limit} onPageChange={setPage} />
            </>
          )}
        </Card>
      )}

      {/* Lead Notes Modal */}
      <Modal isOpen={Boolean(notesLead)} onClose={() => setNotesLead(null)} title={`Notes — ${notesLead?.company || ""}`} description={notesLead?.name}>
        {notesLead && (
          <div className="space-y-4">
            <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">{notesLead.message || "No initial enquiry brief."}</p>
            <div className="max-h-60 space-y-2.5 overflow-y-auto">
              {(notesLead.notes || []).length === 0 ? (
                <p className="text-xs text-slate-400">No CRM notes recorded yet.</p>
              ) : (
                notesLead.notes.map((n, idx) => (
                  <div key={n._id || idx} className="rounded-lg border border-slate-200 p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="font-semibold text-slate-900">{n.author?.name || "Team Member"}</span>
                      <span className="text-[11px] text-slate-400">{formatDate(n.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-slate-600">{n.text}</p>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Log a call summary or follow-up note..."
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
              />
              <Button type="submit" size="sm"><Send className="h-3.5 w-3.5" /> Add</Button>
            </form>
          </div>
        )}
      </Modal>

      <LeadFormModal isOpen={formOpen} onClose={() => setFormOpen(false)} initialLead={editingLead} teamMembers={teamMembers} onSave={handleSaveLead} />
      <ConvertLeadModal isOpen={Boolean(convertingLead)} onClose={() => setConvertingLead(null)} lead={convertingLead} onConvert={handleConvertLead} />
      <ConfirmDialog isOpen={Boolean(deletingLead)} onClose={() => setDeletingLead(null)} onConfirm={handleDeleteLead} title="Delete Lead" message={`Are you sure you want to delete ${deletingLead?.name} (${deletingLead?.company})?`} />
    </div>
  );
}

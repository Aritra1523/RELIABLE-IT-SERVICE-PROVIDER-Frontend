"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { Plus, Search, Building2, Eye, Pencil, Trash2, Globe } from "lucide-react";
import { clientService } from "@/services/clientService";
import { useDebounce } from "@/hooks/useDebounce";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/ui/FeedbackStates";
import { Pagination } from "@/components/ui/Pagination";
import { ClientFormModal } from "@/components/clients/ClientFormModal";

export default function ClientsPage() {
  const user = useSelector((state) => state.auth.user);
  const isAdmin = user?.role === "admin";

  const [clients, setClients] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, totalItems: 0, limit: 8 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [deletingClient, setDeletingClient] = useState(null);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await clientService.list({
        search: debouncedSearch || undefined,
        status: statusFilter !== "All" ? statusFilter : undefined,
        page,
        limit: 8,
      });
      setClients(res.clients || []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      setError(err?.message || "Failed to load clients.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, page]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const handleSave = async (values, id) => {
    try {
      if (id) {
        await clientService.update(id, values);
        toast.success("Client updated");
      } else {
        await clientService.create(values);
        toast.success("Client created");
      }
      setEditingClient(null);
      fetchClients();
      return true;
    } catch (err) {
      toast.error(err?.message || "Failed to save client");
      return false;
    }
  };

  const handleDelete = async () => {
    if (!deletingClient) return;
    try {
      await clientService.remove(deletingClient._id);
      toast.success(`Deleted ${deletingClient.companyName}`);
      setDeletingClient(null);
      fetchClients();
    } catch (err) {
      toast.error(err?.message || "Cannot delete client");
      setDeletingClient(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Clients</h1>
          <p className="mt-1 text-sm text-slate-500">Manage agency accounts, primary contacts, and linked projects.</p>
        </div>
        <Button size="sm" onClick={() => { setEditingClient(null); setFormOpen(true); }}>
          <Plus className="h-4 w-4" /> Add Client
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search company, contact, industry..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Pending">Pending</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchClients} />
      ) : (
        <Card className="overflow-hidden">
          {loading ? (
            <TableSkeleton rows={6} columns={6} />
          ) : clients.length === 0 ? (
            <EmptyState icon={Building2} title="No clients found" actionLabel="Add Client" onAction={() => { setEditingClient(null); setFormOpen(true); }} />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Company & Contact</th>
                      <th className="px-5 py-3">Industry</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Contract Value</th>
                      <th className="px-5 py-3">Created</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {clients.map((client) => (
                      <tr key={client._id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <Link href={`/clients/${client._id}`} className="font-semibold text-slate-900 hover:text-brand-600">
                            {client.companyName}
                          </Link>
                          <p className="text-xs text-slate-500">{client.name} · {client.email}</p>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          <span>{client.industry}</span>
                          {client.website && (
                            <a href={client.website} target="_blank" rel="noreferrer" className="mt-0.5 flex items-center gap-1 text-xs text-brand-600 hover:underline">
                              <Globe className="h-3 w-3" /> Website
                            </a>
                          )}
                        </td>
                        <td className="px-5 py-3.5"><Badge status={client.status} dot>{client.status}</Badge></td>
                        <td className="px-5 py-3.5 font-medium text-slate-900">{formatCurrency(client.totalSpent)}</td>
                        <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(client.createdAt)}</td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Link href={`/clients/${client._id}`}>
                              <Button variant="ghost" size="icon" aria-label="View client"><Eye className="h-4 w-4" /></Button>
                            </Link>
                            <Button variant="ghost" size="icon" onClick={() => { setEditingClient(client); setFormOpen(true); }} aria-label="Edit client">
                              <Pencil className="h-4 w-4" />
                            </Button>
                            {isAdmin && (
                              <Button variant="ghost" size="icon" onClick={() => setDeletingClient(client)} aria-label="Delete client">
                                <Trash2 className="h-4 w-4 text-rose-600" />
                              </Button>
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

      <ClientFormModal isOpen={formOpen} onClose={() => setFormOpen(false)} initialClient={editingClient} onSave={handleSave} />
      <ConfirmDialog isOpen={Boolean(deletingClient)} onClose={() => setDeletingClient(null)} onConfirm={handleDelete} title="Delete Client" message={`Delete ${deletingClient?.companyName}?`} />
    </div>
  );
}

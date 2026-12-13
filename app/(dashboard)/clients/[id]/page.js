"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Mail, Phone, MapPin, Globe, FolderKanban, Calendar } from "lucide-react";
import { clientService } from "@/services/clientService";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/FeedbackStates";

export default function ClientDetailsPage() {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadClient = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await clientService.getById(id);
      setClient(data);
    } catch (err) {
      setError(err?.message || "Failed to load client details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadClient();
  }, [loadClient]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-72 lg:col-span-4" />
          <Skeleton className="h-72 lg:col-span-8" />
        </div>
      </div>
    );
  }

  if (error || !client) {
    return <ErrorState message={error} onRetry={loadClient} />;
  }

  const clientProjects = client.projects || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/clients" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Clients
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{client.companyName}</h1>
            <Badge status={client.status} dot>{client.status}</Badge>
          </div>
          <p className="mt-0.5 text-sm text-slate-500">
            {client.industry} · Client since {formatDate(client.createdAt)}
          </p>
        </div>
        <Link href="/projects"><Button size="sm">View All Projects</Button></Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader><CardTitle>Client Profile</CardTitle></CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="text-xs font-medium uppercase text-slate-400">Primary Contact</p>
              <p className="mt-1 font-medium text-slate-900">{client.name}</p>
            </div>
            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-slate-400" /><span>{client.email}</span></div>
              <div className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-slate-400" /><span>{client.phone}</span></div>
              {client.address && <div className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" /><span>{client.address}</span></div>}
              {client.website && (
                <div className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 text-slate-400" />
                  <a href={client.website} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">{client.website}</a>
                </div>
              )}
            </div>
            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-medium uppercase text-slate-400">Account Notes</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{client.notes || "No internal notes recorded yet."}</p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card><CardContent className="p-4"><p className="text-xs font-medium text-slate-500">Total Projects</p><p className="mt-1.5 text-xl font-semibold text-slate-900">{clientProjects.length}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs font-medium text-slate-500">Contract Value</p><p className="mt-1.5 text-xl font-semibold text-slate-900">{formatCurrency(client.totalSpent)}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs font-medium text-slate-500">Active Deliveries</p><p className="mt-1.5 text-xl font-semibold text-slate-900">{client.activeProjects}</p></CardContent></Card>
          </div>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Associated Projects</CardTitle>
                <CardDescription>Engagements delivered or in progress for this client</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {clientProjects.length === 0 ? (
                <EmptyState icon={FolderKanban} title="No projects yet" description="Create a project to begin tracking milestones and tasks." />
              ) : (
                <div className="space-y-4">
                  {clientProjects.map((project) => (
                    <div key={project._id} className="rounded-lg border border-slate-200 p-4 transition-colors hover:border-slate-300">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <Link href={`/projects/${project._id}`} className="text-sm font-semibold text-slate-900 hover:text-brand-600">
                            {project.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Manager: {project.manager?.name || "—"} · Budget: {formatCurrency(project.budget)}
                          </p>
                        </div>
                        <Badge status={project.status}>{project.status}</Badge>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Deadline: {formatDate(project.deadline)}</span>
                        <span className="font-semibold text-slate-700">{project.progress}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-brand-600" style={{ width: `${project.progress}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

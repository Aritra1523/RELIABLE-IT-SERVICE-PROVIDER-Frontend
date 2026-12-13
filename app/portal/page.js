"use client";

import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { CheckCircle2, Clock, Circle, FileText, Download, MessageSquarePlus, Calendar, FolderKanban } from "lucide-react";
import { portalService } from "@/services/portalService";
import { formatDate } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/FeedbackStates";

export default function ClientPortalPage() {
  const user = useSelector((state) => state.auth.user);

  const [projects, setProjects] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [ticketProject, setTicketProject] = useState("");
  const [ticketType, setTicketType] = useState("Feedback");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadPortal = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await portalService.getOverview();
      setProjects(data.projects || []);
      setTickets(data.tickets || []);
      if (data.projects?.[0]?._id) {
        setTicketProject((prev) => prev || data.projects[0]._id);
      }
    } catch (err) {
      setError(err?.message || "Unable to load client portal.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortal();
  }, [loadPortal]);

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    if (!ticketProject || !subject.trim() || !message.trim()) {
      toast.error("Please select a project and enter both subject and details");
      return;
    }
    setSubmitting(true);
    try {
      const created = await portalService.submitTicket({
        project: ticketProject,
        type: ticketType,
        subject: subject.trim(),
        message: message.trim(),
      });
      setTickets((prev) => [created, ...prev]);
      setSubject("");
      setMessage("");
      toast.success(`${ticketType} sent to your project manager`);
    } catch (err) {
      toast.error(err?.message || "Failed to submit feedback");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDocDownload = (doc) => {
    const blob = new Blob(
      [`AgencyFlow Approved Deliverable\nDocument: ${doc.name}\nSize: ${doc.size}\nSource: ${doc.url}\n`],
      { type: "text/plain;charset=utf-8" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = doc.name.replace(/\.pdf$/i, ".txt");
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${doc.name}`);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadPortal} />;
  }

  const allPermittedDocs = projects.flatMap((p) =>
    (p.documents || []).map((doc) => ({ ...doc, projectName: p.name }))
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Welcome back, {user?.name}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track live progress, inspect approved milestones, download deliverables, and message your delivery team.
        </p>
      </div>

      {projects.length === 0 ? (
        <Card><EmptyState icon={FolderKanban} title="No active projects" description="Projects assigned to your organization will appear here." /></Card>
      ) : (
        <div className="space-y-6">
          {projects.map((project) => (
            <Card key={project._id}>
              <CardHeader>
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <CardTitle className="text-base">{project.name}</CardTitle>
                    <Badge status={project.status} dot>{project.status}</Badge>
                  </div>
                  <CardDescription>
                    Project Manager: {project.manager?.name || "—"} · Target Launch: {formatDate(project.deadline)}
                  </CardDescription>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-brand-600">{project.progress}%</p>
                  <p className="text-[11px] text-slate-500">
                    {project.taskSummary?.completed || 0}/{project.taskSummary?.total || 0} tasks done
                  </p>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${project.progress}%` }} />
                </div>

                <div>
                  <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Approved Milestones</h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {(project.milestones || []).map((m) => (
                      <div key={m._id} className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50/50 p-3.5">
                        <div className="mt-0.5 shrink-0">
                          {m.status === "Completed" ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          ) : m.status === "In Progress" ? (
                            <Clock className="h-4 w-4 text-brand-600" />
                          ) : (
                            <Circle className="h-4 w-4 text-slate-300" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900">{m.title}</p>
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-500">
                            <Calendar className="h-3 w-3" /> {formatDate(m.dueDate)}
                          </p>
                          <div className="mt-1.5"><Badge status={m.status}>{m.status}</Badge></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Permitted Project Documents</CardTitle>
              <CardDescription>Approved specifications, release notes, and guides</CardDescription>
            </div>
          </CardHeader>
          <div className="divide-y divide-slate-100">
            {allPermittedDocs.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-400">No shared documents available yet.</p>
            ) : (
              allPermittedDocs.map((doc) => (
                <div key={doc._id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900">{doc.name}</p>
                      <p className="truncate text-[11px] text-slate-500">{doc.projectName} · {doc.size}</p>
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => handleDocDownload(doc)}>
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Submit Feedback or Support Request</CardTitle>
              <CardDescription>Saved directly to MongoDB and notifies your project manager</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmitTicket} className="space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Select
                  label="Project"
                  value={ticketProject}
                  onChange={(e) => setTicketProject(e.target.value)}
                  options={projects.map((p) => ({ value: p._id, label: p.name }))}
                />
                <Select
                  label="Request Type"
                  value={ticketType}
                  onChange={(e) => setTicketType(e.target.value)}
                  options={[
                    { value: "Feedback", label: "Milestone Feedback" },
                    { value: "Support", label: "Support Request" },
                    { value: "Change Request", label: "Scope / Change Request" },
                  ]}
                />
              </div>
              <Input label="Subject" placeholder="e.g., Export button alignment on mobile" value={subject} onChange={(e) => setSubject(e.target.value)} />
              <Textarea label="Details" rows={3} placeholder="Share details, acceptance feedback, or questions..." value={message} onChange={(e) => setMessage(e.target.value)} />
              <Button type="submit" size="sm" isLoading={submitting}>
                <MessageSquarePlus className="h-4 w-4" /> Submit to Delivery Team
              </Button>
            </form>

            <div className="border-t border-slate-100 pt-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Recent Submissions</p>
              <div className="space-y-2.5">
                {tickets.map((tk) => (
                  <div key={tk._id} className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">[{tk.type}] {tk.subject}</span>
                      <Badge status={tk.status}>{tk.status}</Badge>
                    </div>
                    <p className="mt-1 text-slate-600">{tk.message}</p>
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      {tk.project?.name || "Project"} · {formatDate(tk.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

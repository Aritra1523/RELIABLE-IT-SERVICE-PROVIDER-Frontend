"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Download } from "lucide-react";
import { analyticsService } from "@/services/analyticsService";
import { formatCurrency, formatDate } from "@/lib/utils";
import { downloadCSV } from "@/lib/csv";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Skeleton, ErrorState } from "@/components/ui/FeedbackStates";
import { MonthlyRevenueChart, LeadConversionChart } from "@/components/charts/DashboardCharts";

export default function ReportsPage() {
  const [months, setMonths] = useState(6);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const report = await analyticsService.getReports(months);
      setData(report);
    } catch (err) {
      setError(err?.message || "Failed to load reports.");
    } finally {
      setLoading(false);
    }
  }, [months]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (error || !data) {
    return <ErrorState message={error} onRetry={loadReports} />;
  }

  const { summary, charts, tables } = data;

  const exportProjectsCsv = () => {
    downloadCSV("agencyflow-projects-report", tables.projects, [
      { label: "Project Name", accessor: "name" },
      { label: "Client", accessor: (r) => r.client?.companyName || "" },
      { label: "Manager", accessor: (r) => r.manager?.name || "" },
      { label: "Budget (USD)", accessor: "budget" },
      { label: "Progress (%)", accessor: "progress" },
      { label: "Status", accessor: "status" },
      { label: "Deadline", accessor: (r) => formatDate(r.deadline) },
    ]);
    toast.success("Exported Projects CSV");
  };

  const exportLeadsCsv = () => {
    downloadCSV("agencyflow-leads-report", tables.leads, [
      { label: "Name", accessor: "name" },
      { label: "Company", accessor: "company" },
      { label: "Service", accessor: "requiredService" },
      { label: "Budget (USD)", accessor: "budget" },
      { label: "Source", accessor: "source" },
      { label: "Owner", accessor: (r) => r.assignedTo?.name || "" },
      { label: "Status", accessor: "status" },
    ]);
    toast.success("Exported Leads CSV");
  };

  const exportClientsCsv = () => {
    downloadCSV("agencyflow-clients-report", tables.clients, [
      { label: "Company", accessor: "companyName" },
      { label: "Contact", accessor: "name" },
      { label: "Email", accessor: "email" },
      { label: "Industry", accessor: "industry" },
      { label: "Status", accessor: "status" },
      { label: "Created", accessor: (r) => formatDate(r.createdAt) },
    ]);
    toast.success("Exported Clients CSV");
  };

  const exportWorkloadCsv = () => {
    downloadCSV("agencyflow-team-workload", tables.teamWorkload, [
      { label: "Employee", accessor: "name" },
      { label: "Department", accessor: "department" },
      { label: "Role", accessor: "role" },
      { label: "Active Projects", accessor: "activeProjects" },
      { label: "Assigned Tasks", accessor: "assignedTasks" },
      { label: "Completed Tasks", accessor: "doneTasks" },
    ]);
    toast.success("Exported Team Workload CSV");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Reports & Analytics</h1>
          <p className="mt-1 text-sm text-slate-500">All revenue, conversion, and utilization metrics computed directly from MongoDB.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700">
            <option value={3}>Last 3 Months</option>
            <option value={6}>Last 6 Months</option>
            <option value={12}>Last 12 Months</option>
          </select>
          <Button variant="secondary" size="sm" onClick={exportClientsCsv}><Download className="h-3.5 w-3.5" /> Clients CSV</Button>
          <Button variant="secondary" size="sm" onClick={exportLeadsCsv}><Download className="h-3.5 w-3.5" /> Leads CSV</Button>
          <Button size="sm" onClick={exportProjectsCsv}><Download className="h-3.5 w-3.5" /> Projects CSV</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Period Revenue", value: formatCurrency(summary.totalRevenue) },
          { label: "Lead Conversion Rate", value: `${summary.leadConversionRate}%` },
          { label: "Task Completion Rate", value: `${summary.taskCompletionRate}%` },
          { label: "Active Clients", value: `${summary.activeClients} / ${summary.totalClients}` },
        ].map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="p-4">
              <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
              <p className="mt-1.5 text-xl font-semibold text-slate-900">{kpi.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Revenue Report</CardTitle>
              <CardDescription>Aggregated project budgets for selected period</CardDescription>
            </div>
          </CardHeader>
          <CardContent><MonthlyRevenueChart data={charts.monthlyRevenue} /></CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Lead Conversion Report</CardTitle>
              <CardDescription>Deal progression across CRM stages</CardDescription>
            </div>
          </CardHeader>
          <CardContent><LeadConversionChart data={charts.leadFunnel} /></CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader>
          <div>
            <CardTitle>Team Workload & Delivery Report</CardTitle>
            <CardDescription>Active project allocations and task completion by staff member</CardDescription>
          </div>
          <Button variant="secondary" size="sm" onClick={exportWorkloadCsv}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Team Member</th>
                <th className="px-5 py-3">Department</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Active Projects</th>
                <th className="px-5 py-3">Assigned Tasks</th>
                <th className="px-5 py-3">Completed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tables.teamWorkload.map((row) => (
                <tr key={row._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-medium text-slate-900">{row.name}</td>
                  <td className="px-5 py-3.5 text-slate-600">{row.department}</td>
                  <td className="px-5 py-3.5"><Badge status={row.role} className="capitalize">{row.role}</Badge></td>
                  <td className="px-5 py-3.5 text-slate-700">{row.activeProjects}</td>
                  <td className="px-5 py-3.5 text-slate-700">{row.assignedTasks}</td>
                  <td className="px-5 py-3.5 font-medium text-emerald-700">{row.doneTasks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

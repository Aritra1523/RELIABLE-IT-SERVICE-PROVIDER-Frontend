"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import {
  Building2,
  TrendingUp,
  FolderKanban,
  CheckCircle2,
  ListTodo,
  Users,
  DollarSign,
  Plus,
  CalendarClock,
  ArrowUpRight,
  Activity as ActivityIcon,
} from "lucide-react";
import { analyticsService } from "@/services/analyticsService";
import { formatCurrency, formatDate, formatRelativeTime } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton, ErrorState } from "@/components/ui/FeedbackStates";
import {
  MonthlyRevenueChart,
  ProjectStatusChart,
  LeadConversionChart,
  MonthlyActivityChart,
} from "@/components/charts/DashboardCharts";

export default function DashboardPage() {
  const user = useSelector((state) => state.auth.user);
  const canManage = user?.role === "admin" || user?.role === "manager";

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const overview = await analyticsService.getDashboard();
      setData(overview);
    } catch (err) {
      setError(err?.message || "Failed to load dashboard analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-7">
          {Array.from({ length: 7 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return <ErrorState message={error} onRetry={loadDashboard} />;
  }

  const { kpis, charts, lists } = data;
  const stats = [
    { label: "Total Clients", value: kpis.totalClients, icon: Building2, href: "/clients" },
    { label: "Total Leads", value: kpis.totalLeads, icon: TrendingUp, href: "/leads" },
    { label: "Active Projects", value: kpis.activeProjects, icon: FolderKanban, href: "/projects" },
    { label: "Completed", value: kpis.completedProjects, icon: CheckCircle2, href: "/projects" },
    { label: "Pending Tasks", value: kpis.pendingTasks, icon: ListTodo, href: "/tasks" },
    { label: "Team Members", value: kpis.totalTeam, icon: Users, href: "/team" },
    { label: "Monthly Revenue", value: formatCurrency(kpis.monthlyRevenue), icon: DollarSign, href: "/reports" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Agency Overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Live database metrics across clients, sales pipeline, active deliveries, and team tasks.
          </p>
        </div>
        {canManage && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/leads">
              <Button variant="secondary" size="sm">
                <Plus className="h-3.5 w-3.5" />
                New Lead
              </Button>
            </Link>
            <Link href="/projects">
              <Button size="sm">
                <Plus className="h-3.5 w-3.5" />
                New Project
              </Button>
            </Link>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.label} href={canManage || item.href === "/projects" || item.href === "/tasks" ? item.href : "/dashboard"}>
              <Card className="h-full transition-shadow hover:shadow-card-hover">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">{item.label}</span>
                    <Icon className="h-4 w-4 text-slate-400" />
                  </div>
                  <p className="mt-2.5 text-xl font-semibold tracking-tight text-slate-900">{item.value}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Monthly Revenue</CardTitle>
              <CardDescription>Aggregated from real project budgets over the last 6 months</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <MonthlyRevenueChart data={charts.monthlyRevenue} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Project Status Distribution</CardTitle>
              <CardDescription>Live breakdown across tracked agency projects</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <ProjectStatusChart data={charts.projectStatusDistribution} />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Lead Conversion Pipeline</CardTitle>
              <CardDescription>Current conversion rate: {kpis.conversionRate}%</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <LeadConversionChart data={charts.leadFunnel} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Monthly Project Activity</CardTitle>
              <CardDescription>Engagements initiated per month</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <MonthlyActivityChart data={charts.monthlyRevenue} />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-4">
        {/* Recent Enquiries */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Recent Enquiries</CardTitle>
              <CardDescription>Latest CRM leads</CardDescription>
            </div>
            {canManage && (
              <Link href="/leads" className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">
                All <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </CardHeader>
          <div className="divide-y divide-slate-100">
            {lists.recentLeads.map((lead) => (
              <div key={lead._id} className="flex items-center justify-between gap-2 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900">{lead.name}</p>
                  <p className="truncate text-[11px] text-slate-500">
                    {lead.company} · {formatCurrency(lead.budget)}
                  </p>
                </div>
                <Badge status={lead.status}>{lead.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming Deadlines */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Upcoming Deadlines</CardTitle>
              <CardDescription>Nearest active target dates</CardDescription>
            </div>
            <Link href="/projects" className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">
              All <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <div className="divide-y divide-slate-100">
            {lists.upcomingDeadlines.map((project) => (
              <div key={project._id} className="px-5 py-3">
                <div className="flex items-center justify-between gap-2">
                  <Link href={`/projects/${project._id}`} className="truncate text-xs font-semibold text-slate-900 hover:text-brand-600">
                    {project.name}
                  </Link>
                  <span className="shrink-0 text-xs font-semibold text-slate-700">{project.progress}%</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="truncate">{project.client?.companyName}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-amber-700">
                    <CalendarClock className="h-3 w-3" />
                    {formatDate(project.deadline)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Pending Tasks */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Pending Tasks</CardTitle>
              <CardDescription>Open deliverables</CardDescription>
            </div>
            <Link href="/tasks" className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">
              Board <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <div className="divide-y divide-slate-100">
            {lists.pendingTasks.map((task) => (
              <div key={task._id} className="px-5 py-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-medium text-slate-900 line-clamp-1">{task.title}</p>
                  <Badge status={task.priority}>{task.priority}</Badge>
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{task.assignee?.name}</span>
                  <span>Due {formatDate(task.dueDate)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Live workspace audit trail</CardDescription>
            </div>
            <ActivityIcon className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <div className="divide-y divide-slate-100">
            {lists.recentActivities.slice(0, 5).map((act) => (
              <div key={act._id} className="px-5 py-3 text-xs">
                <p className="text-slate-700 leading-snug">{act.summary}</p>
                <p className="mt-1 text-[11px] text-slate-400">{formatRelativeTime(act.createdAt)}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

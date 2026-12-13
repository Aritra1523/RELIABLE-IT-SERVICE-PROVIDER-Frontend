import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FolderKanban,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
  Briefcase,
  Clock,
  TrendingUp,
} from "lucide-react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { EnquiryForm } from "@/components/landing/EnquiryForm";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export const metadata = {
  title: "AgencyFlow — Run Your IT Agency From Lead to Launch",
  description:
    "Unify CRM lead pipelines, client management, milestone tracking, developer tasks, and client portals in one clean platform built for software agencies.",
};

const FEATURES = [
  { icon: TrendingUp, title: "Lead CRM & Conversion Pipeline", description: "Capture enquiries from your website, track Kanban deal stages, schedule follow-ups, and convert won deals into client records in one click." },
  { icon: FolderKanban, title: "Projects, Milestones & Tasks", description: "Break client engagements into billable milestones, assign project managers and engineers, and monitor sprint progress in real time." },
  { icon: ShieldCheck, title: "Dedicated Client Portal", description: "Give clients an isolated login to inspect approved milestones, download project deliverables, and submit structured feedback—never another client's data." },
  { icon: Users, title: "Role-Based Access Control", description: "Enforce strict backend permissions for Admins, Managers, Developers, and Clients so everyone sees exactly what they need." },
  { icon: BarChart3, title: "Live Revenue & Workload Analytics", description: "Track real-time conversion rates, active project budgets, team capacity, and export clean CSV reports directly from live database records." },
  { icon: Clock, title: "Automated Notifications & Deadlines", description: "Stay ahead of approaching due dates, new enquiries, milestone sign-offs, and task assignments with database-backed in-app alerts." },
];

const WORKFLOW_STEPS = [
  { step: "01", title: "Capture & Qualify Leads", description: "Inbound website enquiries flow automatically into your CRM Kanban board with budget, service type, and follow-up reminders." },
  { step: "02", title: "Convert to Client & Project", description: "When a proposal is approved, convert the lead into a client profile and kickoff project with zero duplicate data entry." },
  { step: "03", title: "Deliver & Share Transparently", description: "Developers ship tasks across sprints while clients track milestone progress and submit feedback through their own portal." },
];

const BENEFITS = [
  "Eliminate scattered spreadsheets, Slack threads, and disconnected CRM tools",
  "Cut weekly client status meetings in half with live milestone visibility",
  "Prevent lead drop-off with structured follow-up dates and ownership",
  "Enforce server-side data isolation between internal staff and external clients",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <LandingNavbar />

      <section className="relative overflow-hidden border-b border-slate-100 bg-slate-50/60 pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Badge tone="brand" className="mb-5 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" />
              Built for Modern Software & Web Agencies
            </Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Run your IT agency from <span className="text-brand-600">first enquiry</span> to final launch.
            </h1>
            <p className="mt-6 text-base leading-relaxed text-slate-600 sm:text-lg">
              AgencyFlow replaces messy spreadsheets and bloated enterprise CRMs with one focused workspace for lead pipelines, client projects, developer tasks, and client portals.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/login">
                <Button size="lg" className="w-full sm:w-auto">
                  Explore Live Workspace
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#enquiry">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">Submit Project Enquiry</Button>
              </a>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Includes seeded Admin, Manager, Developer, and Client accounts backed by MongoDB.
            </p>
          </div>

          <div className="mx-auto mt-14 max-w-5xl rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                </div>
                <div className="rounded-md bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-500">
                  app.agencyflow.io/dashboard
                </div>
                <div className="w-12" />
              </div>

              <div className="grid grid-cols-12 min-h-[320px]">
                <aside className="col-span-3 hidden border-r border-slate-800 bg-sidebar p-4 text-slate-300 sm:block">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-brand-600">
                      <Layers className="h-3.5 w-3.5" />
                    </span>
                    AgencyFlow
                  </div>
                  <div className="mt-6 space-y-1.5 text-xs">
                    {["Dashboard", "Leads CRM", "Clients", "Projects", "Tasks", "Team", "Reports"].map((item, idx) => (
                      <div key={item} className={`rounded-md px-2.5 py-2 ${idx === 0 ? "bg-slate-800 font-medium text-white" : "text-slate-400"}`}>
                        {item}
                      </div>
                    ))}
                  </div>
                </aside>

                <div className="col-span-12 p-5 sm:col-span-9">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Executive Overview</p>
                      <p className="text-xs text-slate-500">Real-time operational snapshot</p>
                    </div>
                    <Badge status="Active" dot>Live Database</Badge>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {[
                      { label: "Active Projects", value: "6", delta: "8 total tracked" },
                      { label: "Open Leads", value: "15", delta: "6-stage Kanban" },
                      { label: "Active Clients", value: "10", delta: "Portal enabled" },
                      { label: "Tasks Tracked", value: "25", delta: "Live sprint board" },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-lg border border-slate-200 bg-white p-3">
                        <p className="text-[11px] font-medium text-slate-500">{stat.label}</p>
                        <p className="mt-1 text-lg font-semibold text-slate-900">{stat.value}</p>
                        <p className="mt-0.5 text-[11px] text-emerald-600">{stat.delta}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>Active Client Deliveries</span>
                      <span className="text-slate-400">Progress</span>
                    </div>
                    <div className="mt-3 space-y-3">
                      {[
                        { name: "Northstar Fleet Dispatch Portal", pct: 67, status: "In Progress" },
                        { name: "FinPeak Investor Risk Dashboard", pct: 75, status: "Review" },
                        { name: "MedSync Clinic Onboarding Suite", pct: 40, status: "In Progress" },
                      ].map((proj) => (
                        <div key={proj.name} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-800">{proj.name}</span>
                            <div className="flex items-center gap-2">
                              <Badge status={proj.status}>{proj.status}</Badge>
                              <span className="w-8 text-right text-slate-500">{proj.pct}%</span>
                            </div>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full rounded-full bg-brand-600" style={{ width: `${proj.pct}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Platform Capabilities</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
              Every module an IT agency needs—working together.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Designed around how engineering-led service companies actually win clients, manage sprints, and ship software on schedule.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-card transition-shadow hover:shadow-card-hover">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-slate-100 bg-slate-50/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Workflow</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
              Zero friction from first enquiry to final milestone
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
                <span className="text-xs font-bold tracking-wider text-brand-600">STEP {item.step}</span>
                <h3 className="mt-2 text-base font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="benefits" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Why Agencies Switch</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                Stop losing margin to disorganized operations.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                Growing agencies rarely fail because of code quality—they stall when leads go cold, scope creeps silently, and clients feel out of the loop.
              </p>

              <ul className="mt-6 space-y-3.5">
                {BENEFITS.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center gap-3">
                  <Briefcase className="h-5 w-5 text-brand-600" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Ready to test the full workspace?</p>
                    <p className="text-xs text-slate-600">Sign in with any pre-seeded demo account.</p>
                  </div>
                </div>
                <Link href="/login" className="mt-4 inline-block">
                  <Button variant="dark" size="sm">
                    Open Workspace Login
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>

            <div id="enquiry" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8 lg:col-span-7">
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-slate-900">Start a Project Enquiry</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Submit your requirements below—entries are saved live into AgencyFlow&apos;s MongoDB Lead CRM and trigger instant manager notifications.
                </p>
              </div>
              <EnquiryForm />
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-950 py-12 text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5 text-white">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-600">
              <Layers className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold">AgencyFlow</span>
          </div>
          <p className="text-xs text-slate-400">&copy; {new Date().getFullYear()} AgencyFlow. IT Agency Business Management Platform.</p>
          <div className="flex items-center gap-5 text-xs">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#enquiry" className="hover:text-white">Contact</a>
            <Link href="/login" className="hover:text-white">Workspace Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

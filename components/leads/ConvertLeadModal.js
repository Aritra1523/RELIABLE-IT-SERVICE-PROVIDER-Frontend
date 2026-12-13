"use client";

import { useState, useEffect } from "react";
import { ArrowRightLeft } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils";

export function ConvertLeadModal({ isOpen, onClose, lead, onConvert }) {
  const [createProject, setCreateProject] = useState(true);
  const [projectName, setProjectName] = useState("");
  const [industry, setIndustry] = useState("Software & Technology");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (lead) {
      setProjectName(`${lead.company} — ${lead.requiredService}`);
      setIndustry("Software & Technology");
      setCreateProject(true);
    }
  }, [lead]);

  if (!lead) return null;

  const handleConfirm = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const ok = await onConvert(lead, {
      industry,
      createProject,
      projectName: projectName.trim() || `${lead.company} — ${lead.requiredService}`,
    });
    setSubmitting(false);
    if (ok) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Convert Lead to Client"
      description="Create a permanent client record and optionally launch a kickoff project without duplicating data."
    >
      <form onSubmit={handleConfirm} className="space-y-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs space-y-1">
          <p className="text-sm font-semibold text-slate-900">{lead.name} · {lead.company}</p>
          <p className="text-slate-600">{lead.email} · {lead.phone}</p>
          <p className="text-slate-600">
            Service: <span className="font-medium text-slate-800">{lead.requiredService}</span> · Budget:{" "}
            <span className="font-medium text-slate-800">{formatCurrency(lead.budget)}</span>
          </p>
        </div>

        <Input label="Client Industry" value={industry} onChange={(e) => setIndustry(e.target.value)} />

        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 p-3.5 hover:bg-slate-50">
          <input
            type="checkbox"
            checked={createProject}
            onChange={(e) => setCreateProject(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
          <div>
            <p className="text-sm font-medium text-slate-900">Also create an initial project</p>
            <p className="text-xs text-slate-500">
              Pre-fills budget ({formatCurrency(lead.budget)}) and seeds a kickoff milestone automatically.
            </p>
          </div>
        </label>

        {createProject && (
          <Input label="Initial Project Name" value={projectName} onChange={(e) => setProjectName(e.target.value)} />
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button type="submit" isLoading={submitting}>
            <ArrowRightLeft className="h-4 w-4" />
            Convert Lead
          </Button>
        </div>
      </form>
    </Modal>
  );
}

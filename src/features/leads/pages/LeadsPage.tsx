import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Icon, MetricCard, PageHeader, Panel } from "../../../shared/components/ui";
import { useAuth } from "../../auth/hooks/useAuth";
import { useLeads } from "../context/LeadContext";
import { LEAD_STATUSES, type CreateLeadPayload, type Lead, type LeadStatus, type UpdateLeadPayload } from "../types/lead";
import { LeadTable } from "../components/LeadTable";
import { LeadCreateDialog } from "../components/LeadCreateDialog";
import { LeadEditDialog } from "../components/LeadEditDialog";
import { LeadStatusDialog } from "../components/LeadStatusDialog";
import { LeadDeleteDialog } from "../components/LeadDeleteDialog";

const statuses: ("All statuses" | LeadStatus)[] = ["All statuses", ...LEAD_STATUSES];
const inputClass = "h-10 w-full rounded-lg border border-border bg-white px-3 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10";

export default function LeadsPage() {
  const { leads, isLoading, error, reloadLeads, createLead, editLead, updateLeadStatus, deleteLead } = useLeads();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<(typeof statuses)[number]>("All statuses");
  const [showCreate, setShowCreate] = useState(false);
  const [isCreatingLead, setIsCreatingLead] = useState(false);
  const [createError, setCreateError] = useState("");
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [isSavingLead, setIsSavingLead] = useState(false);
  const [editError, setEditError] = useState("");
  const [pendingStatusChange, setPendingStatusChange] = useState<{ leadId: string; status: LeadStatus } | null>(null);
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);
  const [deletingLead, setDeletingLead] = useState<Lead | null>(null);
  const [isDeletingLead, setIsDeletingLead] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const visibleLeads = useMemo(() => leads.filter((lead) => {
    const matchesQuery = [lead.id, lead.name, lead.email, lead.phone, lead.categoryName ?? "", lead.serviceInterest, lead.booking ?? ""]
      .some((value) => value.toLowerCase().includes(query.toLowerCase()));
    return matchesQuery && (statusFilter === "All statuses" || lead.status === statusFilter);
  }), [leads, query, statusFilter]);


  const newCount = leads.filter((lead) => lead.status === "New").length;
  const contactedCount = leads.filter((lead) => lead.status === "Contacted").length;
  const confirmedCount = leads.filter((lead) => lead.status === "Confirmed").length;
  const canEditLeads = ["admin", "manager"].includes(user?.role?.toLowerCase() ?? "");

  const closeCreateDialog = () => {
    if (isCreatingLead) return;
    setShowCreate(false);
    setCreateError("");
  };

  const submitNewLead = async (payload: CreateLeadPayload) => {
    setIsCreatingLead(true);
    setCreateError("");
    try {
      await createLead(payload);
      setShowCreate(false);
    } catch (cause) {
      setCreateError(cause instanceof Error ? cause.message : "Could not create the lead.");
    } finally {
      setIsCreatingLead(false);
    }
  };

  const submitStatusChange = async (leadId: string, status: LeadStatus, message: string) => {
    const lead = leads.find((item) => item.id === leadId);
    if (!lead) return;
    setUpdatingLeadId(leadId);
    try {
      await updateLeadStatus(leadId, status, message);
    } finally {
      setUpdatingLeadId(null);
    }
  };

  const submitLeadDelete = async (leadId: string) => {
    const lead = leads.find((item) => item.id === leadId);
    if (!canEditLeads || !lead || lead.bookingId) return;
    setIsDeletingLead(true);
    setDeleteError("");
    try {
      await deleteLead(leadId);
      setDeletingLead(null);
    } catch (cause) {
      setDeleteError(cause instanceof Error ? cause.message : "Could not delete this lead.");
    } finally {
      setIsDeletingLead(false);
    }
  };

  const submitLeadEdit = async (leadId: string, payload: UpdateLeadPayload) => {
    setIsSavingLead(true);
    setEditError("");
    try {
      await editLead(leadId, payload);
      setEditingLead(null);
    } catch (cause) {
      setEditError(cause instanceof Error ? cause.message : "Could not save lead changes.");
    } finally {
      setIsSavingLead(false);
    }
  };

  const closeEditDialog = () => {
    if (isSavingLead) return;
    setEditingLead(null);
    setEditError("");
  };

  return <>
    <PageHeader title="Lead management" description="Capture enquiries, track follow-ups, and move prospects through to a booking." action="Add lead" onAction={() => { setCreateError(""); setShowCreate(true); }} />

    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Total leads" value={String(leads.length)} change="All enquiries" tone="blue" icon="leads" />
      <MetricCard label="New leads" value={String(newCount)} change="Needs first contact" tone={newCount ? "amber" : "green"} icon="sparkle" />
      <MetricCard label="Contacted" value={String(contactedCount)} change="Contact made" tone="blue" icon="users" />
      <MetricCard label="Confirmed" value={String(confirmedCount)} change="Lead confirmed" tone="green" icon="check" />
    </div>

    <Panel className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:px-6">
        <div><h2 className="text-sm font-bold text-ink">Lead pipeline</h2><p className="mt-1 text-xs text-muted">Review lead details, linked records, and the latest status update.</p></div>
        <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold text-brand">{visibleLeads.length} leads</span>
      </div>
      <div className="grid gap-3 border-y border-border bg-[#fcfdfc] p-4 sm:grid-cols-[minmax(240px,1fr)_200px] sm:px-6">
        <label className="relative"><span className="sr-only">Search leads</span><Icon name="search" size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa59e]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search lead ID, customer, name, service, or phone" className={`${inputClass} pl-9`} /></label>
        <select aria-label="Filter leads by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as (typeof statuses)[number])} className={inputClass}>{statuses.map((status) => <option key={status}>{status}</option>)}</select>
      </div>
      {isLoading ? <div className="px-5 py-14 text-center text-sm text-muted" role="status">Loading leads…</div> : error ? <div className="px-5 py-12 text-center"><p className="text-sm font-semibold text-ink">Could not load leads</p><p className="mt-1 text-xs text-muted">{error}</p><Button className="mt-4" onClick={() => void reloadLeads()}>Try again</Button></div> : <LeadTable
        leads={visibleLeads}
        totalLeadCount={leads.length}
        updatingLeadId={updatingLeadId}
        canEditLeads={canEditLeads}
        onOpenLead={(leadId) => navigate(`/leads/${leadId}`)}
        onEditLead={(lead) => { setEditError(""); setEditingLead(lead); }}
        onDeleteLead={(lead) => { setDeleteError(""); setDeletingLead(lead); }}
        onStatusSelect={(lead, status) => {
          if (lead.status !== status) setPendingStatusChange({ leadId: lead.id, status });
        }}
      />}
      <div className="border-t border-border px-5 py-3 text-xs text-muted sm:px-6">Lead records and status history are loaded from `GET /leads`.</div>
    </Panel>

    <LeadStatusDialog
      open={pendingStatusChange !== null}
      lead={leads.find((lead) => lead.id === pendingStatusChange?.leadId) ?? null}
      nextStatus={pendingStatusChange?.status ?? null}
      isSubmitting={updatingLeadId !== null}
      onClose={() => setPendingStatusChange(null)}
      onSubmit={submitStatusChange}
    />

    <LeadCreateDialog open={showCreate} isSubmitting={isCreatingLead} error={createError} onClose={closeCreateDialog} onSubmit={submitNewLead}/>
    <LeadEditDialog open={editingLead !== null} lead={editingLead} isSubmitting={isSavingLead} error={editError} onClose={closeEditDialog} onSubmit={submitLeadEdit}/>
    <LeadDeleteDialog open={deletingLead !== null} lead={deletingLead} isSubmitting={isDeletingLead} error={deleteError} onClose={() => { setDeletingLead(null); setDeleteError(""); }} onConfirm={submitLeadDelete}/>
  </>;
}

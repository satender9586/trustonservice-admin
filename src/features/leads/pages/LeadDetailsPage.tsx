import { useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Avatar, Button, Icon, PageHeader, Panel, StatusBadge } from "../../../shared/components/ui";
import { useLeads } from "../context/LeadContext";
import { useBookings } from "../../bookings/context/BookingContext";
import { LeadConvertDialog } from "../components/LeadConvertDialog";
import { LeadDeleteDialog } from "../components/LeadDeleteDialog";

function DetailItem({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">{label}</dt><dd className="mt-1.5 text-sm font-medium text-ink">{children}</dd></div>;
}

export default function LeadDetailsPage() {
  const { leadId } = useParams();
  const { leads, isLoading, error, reloadLeads, convertLeadToBooking, deleteLead } = useLeads();
  const { reloadBookings } = useBookings();
  const navigate = useNavigate();
  const [isConvertDialogOpen, setIsConvertDialogOpen] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [conversionError, setConversionError] = useState("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const lead = leads.find((item) => item.id === leadId);

  const closeConvertDialog = () => {
    if (isConverting) return;
    setIsConvertDialogOpen(false);
    setConversionError("");
  };

  const submitConversion = async (id: string, notes: string) => {
    setIsConverting(true);
    setConversionError("");
    try {
      await convertLeadToBooking(id, { notes });
      await reloadBookings();
      setIsConvertDialogOpen(false);
    } catch (cause) {
      setConversionError(cause instanceof Error ? cause.message : "Could not convert this lead to a booking.");
    } finally {
      setIsConverting(false);
    }
  };

  const submitDelete = async (id: string) => {
    if (lead?.bookingId || lead?.status === "Confirmed" || lead?.id !== id) return;
    setIsDeleting(true);
    setDeleteError("");
    try {
      await deleteLead(id);
      setIsDeleteDialogOpen(false);
      navigate("/leads");
    } catch (cause) {
      setDeleteError(cause instanceof Error ? cause.message : "Could not delete this lead.");
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return <div className="py-16 text-center text-sm text-muted" role="status">Loading lead details…</div>;
  }

  if (error) {
    return <Panel className="p-8 text-center"><h1 className="font-heading text-lg font-bold text-ink">Could not load lead details</h1><p className="mt-2 text-sm text-muted">{error}</p><Button className="mt-5" onClick={() => void reloadLeads()}>Try again</Button></Panel>;
  }

  if (!lead) {
    return <Panel className="p-8 text-center"><h1 className="font-heading text-lg font-bold text-ink">Lead not found</h1><p className="mt-2 text-sm text-muted">This lead is not in the current lead list.</p><Link to="/leads" className="mt-5 inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark">Back to leads</Link></Panel>;
  }

  return <>
    <Link to="/leads" className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-brand hover:underline"><Icon name="chevron" size={15} className="rotate-180" />Back to leads</Link>
    <PageHeader title="Lead details" description="Contact information, linked service records, follow-ups, and status history." />

    <Panel className="mb-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3"><Avatar initials={lead.name.split(" ").map((part) => part[0]).slice(0, 2).join("")} size="md" /><div><div className="mb-1.5 flex flex-wrap items-center gap-2"><span className="text-xs font-semibold text-brand">{lead.id}</span><StatusBadge value={lead.status} /></div><h1 className="font-heading text-xl font-bold tracking-[-0.04em] text-ink">{lead.name}</h1><p className="mt-1 text-xs text-muted">Created {lead.createdAt}</p></div></div>
        {lead.status === "Confirmed" && !lead.bookingId && <Button onClick={() => { setConversionError(""); setIsConvertDialogOpen(true); }}><Icon name="calendar" size={15}/>Convert to booking</Button>}
        {lead.bookingId && <Link to={`/bookings/${lead.bookingId}`} className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-white px-3 text-xs font-semibold text-ink hover:bg-page"><Icon name="calendar" size={15} />Open booking</Link>}
        {!lead.bookingId && lead.status !== "Confirmed" && <Button className="bg-[#b7443c] hover:bg-[#9f3932]" onClick={() => { setDeleteError(""); setIsDeleteDialogOpen(true); }}>Delete lead</Button>}
      </div>
      <dl className="mt-6 grid gap-5 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-4">
        <DetailItem label="Email">{lead.email || "Not provided"}</DetailItem>
        <DetailItem label="Phone">{lead.phone || "Not provided"}</DetailItem>
        <DetailItem label="Category">{lead.categoryName || "—"}</DetailItem>
        <DetailItem label="Service">{lead.serviceInterest || "—"}</DetailItem>
        <DetailItem label="Lead source">{lead.source || "—"}</DetailItem>
        <DetailItem label="Booking">{lead.bookingId ? <Link to={`/bookings/${lead.bookingId}`} className="text-brand hover:underline">{lead.booking || lead.bookingId}</Link> : lead.booking || "Not linked"}</DetailItem>
        <DetailItem label="Last updated">{lead.updatedAt || "—"}</DetailItem>
      </dl>
      {lead.notes && <div className="mt-5 border-t border-border pt-4"><h2 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">Lead notes</h2><p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#526258]">{lead.notes}</p></div>}
      {lead.status === "Lost" && lead.lostReason && <div className="mt-4 rounded-lg bg-[#fff5f3] p-3"><h2 className="text-xs font-semibold text-[#a64840]">Lost reason</h2><p className="mt-1 text-sm text-[#7c514d]">{lead.lostReason}</p></div>}
    </Panel>

    <div className="grid gap-5 xl:grid-cols-2">
      <Panel className="overflow-hidden">
        <div className="border-b border-border p-5 sm:px-6"><h2 className="text-sm font-bold text-ink">Status history</h2><p className="mt-1 text-xs text-muted">Recorded updates for this lead.</p></div>
        {lead.statusHistory?.length ? <ol className="divide-y divide-[#edf0ed]">{[...lead.statusHistory].reverse().map((entry, index) => <li key={`${entry.date}-${index}`} className="flex gap-3 p-5 sm:px-6"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><StatusBadge value={entry.status} /><time className="text-[10px] text-muted">{entry.date}</time></div><p className="mt-2 text-sm leading-relaxed text-ink">{entry.message || "No update message."}</p>{entry.changedBy && <p className="mt-1 text-[10px] text-muted">Updated by {entry.changedBy}</p>}</div></li>)}</ol> : <p className="px-5 py-10 text-center text-sm text-muted">No status history has been recorded.</p>}
      </Panel>

      <Panel className="overflow-hidden">
        <div className="border-b border-border p-5 sm:px-6"><h2 className="text-sm font-bold text-ink">Follow-ups</h2><p className="mt-1 text-xs text-muted">Scheduled or completed follow-up actions.</p></div>
        {lead.followUps?.length ? <ul className="divide-y divide-[#edf0ed]">{lead.followUps.map((followUp, index) => <li key={`${followUp.date}-${index}`} className="p-5 sm:px-6"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-semibold text-ink">{followUp.date}</span>{followUp.status && <StatusBadge value={followUp.status} />}</div><p className="mt-2 text-sm leading-relaxed text-[#526258]">{followUp.message || "No follow-up notes."}</p>{followUp.assignedTo && <p className="mt-1 text-[10px] text-muted">Assigned to {followUp.assignedTo}</p>}</li>)}</ul> : <p className="px-5 py-10 text-center text-sm text-muted">No follow-ups recorded.</p>}
      </Panel>
    </div>
    <LeadConvertDialog open={isConvertDialogOpen} lead={lead} isSubmitting={isConverting} error={conversionError} onClose={closeConvertDialog} onSubmit={submitConversion}/>
    <LeadDeleteDialog open={isDeleteDialogOpen} lead={lead?.bookingId ? null : lead ?? null} isSubmitting={isDeleting} error={deleteError} onClose={() => { if (!isDeleting) { setIsDeleteDialogOpen(false); setDeleteError(""); } }} onConfirm={submitDelete}/>
  </>;
}

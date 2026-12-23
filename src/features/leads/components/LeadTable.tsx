import { useState } from "react";
import { Icon } from "../../../shared/components/ui";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "../types/lead";

type LeadTableProps = {
  leads: Lead[];
  totalLeadCount: number;
  updatingLeadId: string | null;
  canEditLeads: boolean;
  onOpenLead: (leadId: string) => void;
  onEditLead: (lead: Lead) => void;
  onDeleteLead: (lead: Lead) => void;
  onStatusSelect: (lead: Lead, status: LeadStatus) => void;
};

export function LeadTable({ leads, totalLeadCount, updatingLeadId, canEditLeads, onOpenLead, onEditLead, onDeleteLead, onStatusSelect }: LeadTableProps) {
  const [openActionLeadId, setOpenActionLeadId] = useState<string | null>(null);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] border-collapse text-left">
        <thead>
          <tr className="border-b border-border bg-[#fafbf9]">
            {["Lead ID", "Name", "Service", "Phone", "Status", "Last follow-up", ...(canEditLeads ? ["Actions"] : [])].map((heading) => (
              <th key={heading} className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.07em] text-muted">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {leads.length ? leads.map((lead) => {
            const latestUpdate = lead.followUps?.at(-1) ?? lead.statusHistory?.at(-1);
            const updateActor = latestUpdate && ("changedBy" in latestUpdate ? latestUpdate.changedBy : latestUpdate.assignedTo);
            const isConverted = Boolean(lead.bookingId);

            return (
              <tr
                key={lead.id}
                role="link"
                tabIndex={0}
                aria-label={`View full details for lead ${lead.name}`}
                onClick={() => onOpenLead(lead.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onOpenLead(lead.id);
                  }
                }}
                className="cursor-pointer border-b border-[#edf0ed] last:border-0 hover:bg-[#f6faf7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
              >
                <td className="px-5 py-4 text-xs font-semibold text-brand">{lead.id}</td>
                <td className="px-5 py-4"><span className="block text-xs font-semibold text-ink">{lead.name}</span><span className="mt-1 block text-[10px] text-muted">{lead.email || "No email"}</span></td>
                <td className="px-5 py-4 text-xs font-medium text-ink">{lead.serviceInterest || "—"}</td>
                <td className="px-5 py-4 text-xs text-[#66746d]">{lead.phone || "—"}</td>
                <td className="px-5 py-4">
                  <select
                    aria-label={`Change status for ${lead.name}`}
                    value={lead.status}
                    disabled={updatingLeadId === lead.id}
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                    onChange={(event) => onStatusSelect(lead, event.target.value as LeadStatus)}
                    className="h-9 rounded-lg border border-border bg-white px-2.5 text-xs text-ink outline-none focus:border-brand disabled:cursor-wait disabled:opacity-60"
                  >
                    {LEAD_STATUSES.map((status) => <option key={status} disabled={isConverted && status === "Confirmed"}>{status}</option>)}
                  </select>
                </td>
                <td className="max-w-[340px] px-5 py-4 text-xs text-[#66746d]">
                  {latestUpdate ? <>
                    <span className="block max-w-[320px] truncate text-ink">{latestUpdate.message || latestUpdate.status || "Follow-up recorded"}</span>
                    <span className="mt-1 block text-[10px] text-muted">{updateActor ? `By ${updateActor} · ` : ""}{latestUpdate.date}</span>
                  </> : "No follow-up history"}
                </td>
                {canEditLeads && <td className="px-5 py-4" onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}>
                  {!isConverted && <div className="relative">
                    <button type="button" aria-label={`Lead actions for ${lead.name}`} aria-haspopup="menu" aria-expanded={openActionLeadId === lead.id} onClick={() => setOpenActionLeadId((current) => current === lead.id ? null : lead.id)} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-page hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"><Icon name="more" size={17}/></button>
                    {openActionLeadId === lead.id && <div role="menu" className="absolute right-0 z-10 mt-1 min-w-36 rounded-lg border border-border bg-white p-1 shadow-lg"><button type="button" role="menuitem" onClick={() => { setOpenActionLeadId(null); onEditLead(lead); }} className="w-full rounded-md px-3 py-2 text-left text-xs font-medium text-ink hover:bg-page">Edit lead</button><button type="button" role="menuitem" onClick={() => { setOpenActionLeadId(null); onDeleteLead(lead); }} className="w-full rounded-md px-3 py-2 text-left text-xs font-medium text-[#b7443c] hover:bg-[#fff0ee]">Delete lead</button></div>}
                  </div>}
                </td>}
              </tr>
            );
          }) : <tr><td colSpan={canEditLeads ? 7 : 6} className="px-5 py-14 text-center text-sm text-muted">{totalLeadCount ? "No leads match these filters." : "No leads returned by the API."}</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

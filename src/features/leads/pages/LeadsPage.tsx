import { useMemo, useState, type FormEvent } from "react";
import { Avatar, Button, Dialog, Icon, MetricCard, PageHeader, Panel, StatusBadge } from "../../../shared/components/ui";
import { useLeads } from "../context/LeadContext";
import type { LeadStatus } from "../../../services/leadService";

const statuses: ("All statuses" | LeadStatus)[] = ["All statuses", "New", "Contacted", "Confirmed", "Qualified", "Follow-up", "Converted", "Lost", "Cancelled"];
const inputClass = "h-10 w-full rounded-lg border border-border bg-white px-3 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10";
const labelClass = "mb-1.5 block text-xs font-semibold text-[#30443b]";
const initials = (name: string) => name.split(" ").map((part) => part[0]).slice(0, 2).join("");

export default function LeadsPage() {
  const { leads, isLoading, error, reloadLeads, addLead } = useLeads();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<(typeof statuses)[number]>("All statuses");
  const [showCreate, setShowCreate] = useState(false);

  const visibleLeads = useMemo(() => leads.filter((lead) => {
    const matchesQuery = [lead.id, lead.name, lead.email, lead.phone, lead.categoryName ?? "", lead.serviceInterest, lead.booking ?? "", lead.customer ?? ""]
      .some((value) => value.toLowerCase().includes(query.toLowerCase()));
    return matchesQuery && (statusFilter === "All statuses" || lead.status === statusFilter);
  }), [leads, query, statusFilter]);

  const newCount = leads.filter((lead) => lead.status === "New").length;
  const contactedCount = leads.filter((lead) => lead.status === "Contacted").length;
  const confirmedCount = leads.filter((lead) => lead.status === "Confirmed").length;

  const createLead = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    addLead({
      name: String(formData.get("name")).trim(),
      email: String(formData.get("email")).trim(),
      phone: String(formData.get("phone")).trim(),
      serviceInterest: String(formData.get("serviceInterest")).trim(),
      source: String(formData.get("source")),
      status: "New",
      notes: String(formData.get("notes")).trim(),
    });
    setShowCreate(false);
  };

  return <>
    <PageHeader title="Lead management" description="Capture enquiries, track follow-ups, and move prospects through to a booking." action="Add lead" onAction={() => setShowCreate(true)} />

    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Total leads" value={String(leads.length)} change="All enquiries" tone="blue" icon="leads" />
      <MetricCard label="New leads" value={String(newCount)} change="Needs first contact" tone={newCount ? "amber" : "green"} icon="sparkle" />
      <MetricCard label="Contacted" value={String(contactedCount)} change="Follow-up started" tone="blue" icon="users" />
      <MetricCard label="Confirmed" value={String(confirmedCount)} change="Lead confirmed" tone="green" icon="check" />
    </div>

    <Panel className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:px-6">
        <div><h2 className="text-sm font-bold text-ink">Lead pipeline</h2><p className="mt-1 text-xs text-muted">Review lead details, linked records, and the latest status update.</p></div>
        <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold text-brand">{visibleLeads.length} leads</span>
      </div>
      <div className="grid gap-3 border-y border-border bg-[#fcfdfc] p-4 sm:grid-cols-[minmax(240px,1fr)_200px] sm:px-6">
        <label className="relative"><span className="sr-only">Search leads</span><Icon name="search" size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa59e]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, contact, service, or source" className={`${inputClass} pl-9`} /></label>
        <select aria-label="Filter leads by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as (typeof statuses)[number])} className={inputClass}>{statuses.map((status) => <option key={status}>{status}</option>)}</select>
      </div>
      {isLoading ? <div className="px-5 py-14 text-center text-sm text-muted" role="status">Loading leads…</div> : error ? <div className="px-5 py-12 text-center"><p className="text-sm font-semibold text-ink">Could not load leads</p><p className="mt-1 text-xs text-muted">{error}</p><Button className="mt-4" onClick={() => void reloadLeads()}>Try again</Button></div> : <div className="overflow-x-auto">
        <table className="w-full min-w-[1280px] border-collapse text-left">
          <thead><tr className="border-b border-border bg-[#fafbf9]">{["Lead", "Phone", "Category", "Service", "Booking", "Customer", "Status", "Latest status history"].map((heading) => <th key={heading} className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.07em] text-muted">{heading}</th>)}</tr></thead>
          <tbody>
            {visibleLeads.length ? visibleLeads.map((lead, index) => {
              const latestUpdate = lead.statusHistory?.[lead.statusHistory.length - 1];
              return <tr key={lead.id} className="border-b border-[#edf0ed] last:border-0 hover:bg-[#f6faf7]">
                <td className="px-5 py-4"><div className="flex items-center gap-2.5"><Avatar initials={initials(lead.name)} tone={(["green", "blue", "amber", "rose"] as const)[index % 4]} size="sm" /><div><span className="block text-xs font-semibold text-ink">{lead.name}</span><span className="mt-1 block text-[10px] text-muted">{lead.email || "No email"}</span><span className="mt-1 block text-[10px] text-brand">{lead.id} · {lead.createdAt}</span></div></div></td>
                <td className="px-5 py-4 text-xs text-[#66746d]">{lead.phone || "—"}</td>
                <td className="px-5 py-4 text-xs text-[#66746d]">{lead.categoryName || "—"}</td>
                <td className="px-5 py-4 text-xs font-medium text-ink">{lead.serviceInterest || "—"}</td>
                <td className="px-5 py-4 text-xs text-[#66746d]">{lead.booking || "—"}</td>
                <td className="px-5 py-4 text-xs text-[#66746d]">{lead.customer || "—"}</td>
                <td className="px-5 py-4"><StatusBadge value={lead.status} /></td>
                <td className="max-w-[300px] px-5 py-4 text-xs text-[#66746d]">{latestUpdate ? <><span className="block max-w-[280px] truncate text-ink">{latestUpdate.message || latestUpdate.status}</span><span className="mt-1 block text-[10px] text-muted">{latestUpdate.changedBy ? `By ${latestUpdate.changedBy} · ` : ""}{latestUpdate.date}</span></> : "No status history"}</td>
              </tr>;
            }) : <tr><td colSpan={8} className="px-5 py-14 text-center text-sm text-muted">{leads.length ? "No leads match these filters." : "No leads returned by the API."}</td></tr>}
          </tbody>
        </table>
      </div>}
      <div className="border-t border-border px-5 py-3 text-xs text-muted sm:px-6">Lead records and status history are loaded from `GET /leads`.</div>
    </Panel>

    <Dialog open={showCreate} title="Add a lead" description="Capture the prospect’s contact details and the service they’re interested in." onClose={() => setShowCreate(false)} className="max-w-2xl">
      <form onSubmit={createLead} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className={labelClass}>Name <span className="text-[#c35d51]">*</span></span><input required name="name" autoComplete="name" className={inputClass} /></label>
          <label><span className={labelClass}>Phone <span className="text-[#c35d51]">*</span></span><input required name="phone" type="tel" autoComplete="tel" className={inputClass} /></label>
          <label><span className={labelClass}>Email</span><input name="email" type="email" autoComplete="email" className={inputClass} /></label>
          <label><span className={labelClass}>Service interest <span className="text-[#c35d51]">*</span></span><input required name="serviceInterest" placeholder="e.g. Home cleaning" className={inputClass} /></label>
          <label><span className={labelClass}>Enquiry source</span><select name="source" className={inputClass}><option>Website</option><option>Phone call</option><option>Customer referral</option><option>Partner referral</option><option>Social media</option><option>Other</option></select></label>
          <label className="sm:col-span-2"><span className={labelClass}>Notes</span><textarea name="notes" rows={3} placeholder="Add useful context for the follow-up" className="w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/10" /></label>
        </div>
        <div className="flex justify-end gap-2 border-t border-border pt-4"><Button variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button><Button type="submit"><Icon name="plus" size={16} />Create lead</Button></div>
      </form>
    </Dialog>
  </>;
}

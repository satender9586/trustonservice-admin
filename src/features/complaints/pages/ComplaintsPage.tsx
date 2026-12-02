import { useMemo, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Avatar, Button, Dialog, Icon, MetricCard, PageHeader, Panel, StatusBadge } from "../../../shared/components/ui";
import { useBookings } from "../../bookings/context/BookingContext";
import { useCustomerDirectory } from "../../customers/context/CustomerDirectoryContext";
import { useServiceOperations } from "../../../contexts/ServiceOperationsContext";
import type { ComplaintStatus } from "../../../services/operationsService";

const complaintStatuses: ("All statuses" | ComplaintStatus)[] = ["All statuses", "Open", "In Progress", "Escalated", "Resolved", "Closed"];
const inputClass = "h-10 w-full rounded-lg border border-border bg-white px-3 text-xs text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/10";
const fieldLabel = "mb-1.5 block text-xs font-semibold text-[#30443b]";
const initials = (name: string) => name.split(" ").map((part) => part[0]).slice(0, 2).join("");

export default function ComplaintsPage() {
  const { complaints, jobs, createComplaint } = useServiceOperations();
  const { bookings } = useBookings();
  const { customers } = useCustomerDirectory();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedBookingId = searchParams.get("bookingId") ?? "";
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<(typeof complaintStatuses)[number]>("All statuses");
  const [showCreate, setShowCreate] = useState(Boolean(requestedBookingId));
  const [bookingId, setBookingId] = useState(requestedBookingId);
  const [customerId, setCustomerId] = useState("");
  const openCount = complaints.filter((item) => ["Open", "In Progress"].includes(item.status)).length;
  const escalatedCount = complaints.filter((item) => item.status === "Escalated").length;
  const resolvedCount = complaints.filter((item) => ["Resolved", "Closed"].includes(item.status)).length;
  const visibleComplaints = useMemo(() => complaints.filter((complaint) => [complaint.id, complaint.title, complaint.customerName, complaint.serviceName, complaint.category, complaint.bookingId].some((value) => value.toLowerCase().includes(query.toLowerCase())) && (statusFilter === "All statuses" || complaint.status === statusFilter)), [complaints, query, statusFilter]);
  const selectedCustomer = customers.find((customer) => customer.id === customerId);

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const booking = bookings.find((item) => item.id === String(data.get("bookingId")));
    const customer = booking ? customers.find((item) => item.id === booking.customerId) : selectedCustomer;
    if (!customer) return;
    const created = createComplaint({
      bookingId: booking?.id ?? "",
      jobId: booking ? jobs.find((job) => job.bookingId === booking.id)?.id ?? "" : "",
      customerId: customer.id,
      customerName: customer.name,
      serviceName: booking?.serviceName ?? String(data.get("serviceName") ?? "General customer issue").trim(),
      category: String(data.get("category")),
      title: String(data.get("title")).trim(),
      description: String(data.get("description")).trim(),
      severity: String(data.get("severity")) as "Low" | "Medium" | "High" | "Urgent",
    });
    setShowCreate(false);
    navigate(`/complaints/${created.id}`);
  };

  const linkedBooking = bookings.find((booking) => booking.id === bookingId);

  return <>
    <PageHeader title="Complaint management" description="Investigate customer issues, link them to the original service, assign an owner, and record the resolution." action="Log complaint" onAction={() => setShowCreate(true)} />
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><MetricCard label="Open cases" value={String(openCount)} change="Needs investigation" tone={openCount ? "amber" : "green"} icon="message"/><MetricCard label="Escalated" value={String(escalatedCount)} change="Manager review required" tone={escalatedCount ? "red" : "green"} icon="arrow"/><MetricCard label="Resolved & closed" value={String(resolvedCount)} change="Customer follow-up complete" tone="green" icon="check"/><MetricCard label="Total cases" value={String(complaints.length)} change="Linked customer history" tone="blue" icon="users"/></div>

    <Panel className="overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-6"><div><h2 className="text-sm font-bold text-ink">Customer issue queue</h2><p className="mt-1 text-xs text-muted">Complaints remain separate from bookings and retain links to their customer and service.</p></div><span className="rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold text-brand">{visibleComplaints.length} cases</span></div>
      <div className="grid gap-3 border-y border-border bg-[#fcfdfc] p-4 md:grid-cols-[minmax(240px,1fr)_200px] sm:px-6"><label className="relative"><Icon name="search" size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa59e]"/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search case, customer, booking, or issue" className="h-10 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-sm outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></label><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as (typeof complaintStatuses)[number])} aria-label="Filter complaint status" className={inputClass}>{complaintStatuses.map((status) => <option key={status}>{status}</option>)}</select></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[1000px] border-collapse text-left"><thead><tr className="border-b border-border bg-[#fafbf9]">{["Case", "Customer", "Issue & service", "Booking", "Severity", "Assigned to", "Status"].map((heading) => <th key={heading} className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.07em] text-muted">{heading}</th>)}</tr></thead><tbody>{visibleComplaints.length ? visibleComplaints.map((complaint) => <tr key={complaint.id} role="link" tabIndex={0} aria-label={`Open complaint ${complaint.id}: ${complaint.title}`} onClick={() => navigate(`/complaints/${complaint.id}`)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); navigate(`/complaints/${complaint.id}`); } }} className="cursor-pointer border-b border-[#edf0ed] last:border-0 hover:bg-[#f6faf7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand">
        <td className="px-5 py-4"><span className="block text-xs font-semibold text-brand">{complaint.id}</span><span className="mt-1 block text-[10px] text-muted">{complaint.createdAt}</span></td><td className="px-5 py-4"><div className="flex items-center gap-2"><Avatar initials={initials(complaint.customerName)} size="sm"/><div><span className="block text-xs font-semibold text-ink">{complaint.customerName}</span><span className="mt-1 block text-[10px] text-muted">{complaint.customerId}</span></div></div></td><td className="px-5 py-4"><span className="block max-w-56 truncate text-xs font-semibold text-ink">{complaint.title}</span><span className="mt-1 block text-[10px] text-muted">{complaint.category} · {complaint.serviceName}</span></td><td className="px-5 py-4">{complaint.bookingId ? <span className="text-xs font-semibold text-brand">{complaint.bookingId}</span> : <span className="text-xs text-muted">General issue</span>}</td><td className="px-5 py-4"><StatusBadge value={complaint.severity}/></td><td className="px-5 py-4 text-xs text-[#66746d]">{complaint.assignedEmployeeId || "Unassigned"}</td><td className="px-5 py-4"><StatusBadge value={complaint.status}/></td>
      </tr>) : <tr><td colSpan={7} className="px-5 py-14 text-center text-sm text-muted">No complaints match these filters.</td></tr>}</tbody></table></div><div className="border-t border-border px-5 py-3 text-xs text-muted sm:px-6">Case creation and workflow updates are saved in this browser prototype.</div>
    </Panel>

    <Dialog open={showCreate} title="Log a customer complaint" description="Link the issue to its booking when possible so the service and customer history stay connected." onClose={() => setShowCreate(false)} className="max-w-2xl">
      <form onSubmit={handleCreate} className="space-y-4"><div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className={fieldLabel} htmlFor="complaint-booking">Related booking <span className="font-normal text-muted">(optional)</span></label><select id="complaint-booking" name="bookingId" value={bookingId} onChange={(event) => { setBookingId(event.target.value); setCustomerId(""); }} className={inputClass}><option value="">No booking link · General issue</option>{bookings.map((booking) => <option key={booking.id} value={booking.id}>{booking.id} · {booking.customerName} · {booking.serviceName}</option>)}</select></div>
        {!linkedBooking && <div className="sm:col-span-2"><label className={fieldLabel} htmlFor="complaint-customer">Customer <span className="text-[#c35d51]">*</span></label><select required id="complaint-customer" value={customerId} onChange={(event) => setCustomerId(event.target.value)} className={inputClass}><option value="">Select customer</option>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · {customer.id}</option>)}</select></div>}
        {linkedBooking ? <div className="sm:col-span-2 rounded-lg bg-brand-soft p-3 text-xs text-brand">This complaint will be linked to {linkedBooking.customerName}, {linkedBooking.serviceName}, and booking {linkedBooking.id}.</div> : <div className="sm:col-span-2"><label className={fieldLabel} htmlFor="complaint-service">Related service</label><input id="complaint-service" name="serviceName" placeholder="e.g. Split AC maintenance" className={inputClass}/></div>}
        <div><label className={fieldLabel} htmlFor="complaint-category">Issue type</label><select id="complaint-category" name="category" className={inputClass}><option>Service quality</option><option>Missed appointment</option><option>Scheduling</option><option>Technician conduct</option><option>Billing</option><option>Property damage</option><option>Safety concern</option><option>Other</option></select></div>
        <div><label className={fieldLabel} htmlFor="complaint-severity">Severity</label><select id="complaint-severity" name="severity" className={inputClass}><option>Low</option><option>Medium</option><option>High</option><option>Urgent</option></select></div>
        <div className="sm:col-span-2"><label className={fieldLabel} htmlFor="complaint-title">Issue summary <span className="text-[#c35d51]">*</span></label><input required id="complaint-title" name="title" placeholder="Briefly describe the customer issue" className={inputClass}/></div>
        <div className="sm:col-span-2"><label className={fieldLabel} htmlFor="complaint-description">Investigation details <span className="text-[#c35d51]">*</span></label><textarea required id="complaint-description" name="description" rows={4} placeholder="Record what the customer reported, supporting details, and any immediate action taken." className="w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"/></div>
      </div><div className="flex justify-end gap-2 border-t border-border pt-4"><Button variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button><Button type="submit"><Icon name="plus" size={16}/>Create complaint</Button></div></form>
    </Dialog>
  </>;
}

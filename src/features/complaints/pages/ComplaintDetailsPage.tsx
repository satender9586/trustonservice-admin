import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Avatar, Icon, Panel, StatusBadge } from "../../../shared/components/ui";
import { useServiceOperations } from "../../../contexts/ServiceOperationsContext";
import { useEmployees } from "../../employees/context/EmployeeContext";
import type { ComplaintStatus } from "../../../services/operationsService";

const nextStatuses: Record<ComplaintStatus, ComplaintStatus[]> = { Open: ["In Progress", "Escalated"], "In Progress": ["Escalated", "Resolved"], Escalated: ["In Progress", "Resolved"], Resolved: ["In Progress", "Closed"], Closed: [] };
const initials = (name: string) => name.split(" ").map((part) => part[0]).slice(0, 2).join("");

export default function ComplaintDetailsPage() {
  const { complaintId } = useParams();
  const { complaints, jobs, updateComplaint } = useServiceOperations();
  const { employees } = useEmployees();
  const complaint = complaints.find((item) => item.id === complaintId);
  const [resolution, setResolution] = useState(complaint?.resolution ?? "");
  const [message, setMessage] = useState("");
  if (!complaint) return <Navigate to="/complaints" replace/>;
  const assignedEmployee = employees.find((employee) => employee.id === complaint.assignedEmployeeId);
  const eligibleEmployees = employees.filter((employee) => employee.status === "Active" || employee.id === complaint.assignedEmployeeId);
  const relatedJob = jobs.find((job) => job.id === complaint.jobId);
  const canEdit = complaint.status !== "Closed";

  const changeStatus = (status: ComplaintStatus) => {
    if (status === "Resolved" && !resolution.trim()) {
      setMessage("Add a resolution summary before resolving this complaint.");
      return;
    }
    setMessage("");
    updateComplaint(complaint.id, { status, resolution: status === "Resolved" ? resolution.trim() : complaint.resolution }, "Aarav Mehta", `Complaint ${status.toLowerCase()}`, status === "Resolved" ? resolution.trim() : `Case status changed from ${complaint.status} to ${status}.`);
  };

  const assignEmployee = (employeeId: string) => {
    const employee = eligibleEmployees.find((person) => person.id === employeeId);
    const status = employee && complaint.status === "Open" ? "In Progress" : complaint.status;
    updateComplaint(complaint.id, { assignedEmployeeId: employeeId, status }, "Aarav Mehta", employee ? "Complaint assigned" : "Complaint unassigned", employee ? `${employee.name} was assigned to investigate this case.` : "The case owner was removed.");
  };

  const saveResolution = () => {
    if (!resolution.trim()) {
      setMessage("Enter a resolution summary before closing the investigation.");
      return;
    }
    setMessage("");
    updateComplaint(complaint.id, { resolution: resolution.trim(), status: "Resolved" }, "Aarav Mehta", "Complaint resolved", resolution.trim());
  };

  return <>
    <div className="mb-5"><Link to="/complaints" className="inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-brand"><Icon name="chevron" size={15} className="rotate-180"/>Complaint queue</Link></div>
    <Panel className="mb-5 p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><div className="mb-2 flex flex-wrap items-center gap-2"><span className="font-heading text-sm font-bold text-brand">{complaint.id}</span><StatusBadge value={complaint.status}/><StatusBadge value={complaint.severity}/></div><h1 className="font-heading text-xl font-bold tracking-[-0.04em] text-ink sm:text-2xl">{complaint.title}</h1><p className="mt-1.5 text-sm text-muted">{complaint.category} · Reported {complaint.createdAt}</p></div>{complaint.bookingId && <Link to={`/bookings/${complaint.bookingId}`} className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs font-semibold text-ink hover:bg-page"><Icon name="calendar" size={15}/>Booking {complaint.bookingId}</Link>}</div></Panel>

    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.75fr)]"><div className="space-y-5">
      <Panel className="overflow-hidden"><div className="border-b border-border p-5 sm:px-6"><h2 className="text-sm font-bold text-ink">Customer issue</h2><p className="mt-1 text-xs text-muted">Complaint record linked to the customer and originating service.</p></div><div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6"><div><span className="block text-[10px] font-semibold uppercase tracking-wide text-muted">Customer</span><Link to={`/customers/${complaint.customerId}`} className="mt-2 flex w-fit items-center gap-2.5"><Avatar initials={initials(complaint.customerName)} size="sm"/><span><span className="block text-xs font-semibold text-brand">{complaint.customerName}</span><span className="mt-0.5 block text-[10px] text-muted">{complaint.customerId} · View full history</span></span></Link></div><div><span className="block text-[10px] font-semibold uppercase tracking-wide text-muted">Related service</span><span className="mt-2 block text-xs font-semibold text-ink">{complaint.serviceName || "General customer issue"}</span><span className="mt-1 block text-[10px] text-muted">{complaint.category}</span></div>{complaint.bookingId && <div><span className="block text-[10px] font-semibold uppercase tracking-wide text-muted">Original booking</span><Link to={`/bookings/${complaint.bookingId}`} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">{complaint.bookingId}<Icon name="arrow" size={13}/></Link></div>}{complaint.jobId && <div><span className="block text-[10px] font-semibold uppercase tracking-wide text-muted">Related work order</span><span className="mt-2 block text-xs font-semibold text-ink">{relatedJob?.id ?? complaint.jobId}</span><span className="mt-1 block text-[10px] text-muted">{relatedJob?.status ?? "Service job reference"}</span></div>}</div><div className="border-t border-border p-5 sm:px-6"><h3 className="text-xs font-semibold text-ink">Customer report</h3><p className="mt-2 rounded-lg bg-[#fafbf9] p-4 text-sm leading-relaxed text-[#66746d]">{complaint.description}</p></div>{complaint.resolution && <div className="border-t border-[#d9eadf] bg-[#f5faf6] p-5 sm:px-6"><h3 className="flex items-center gap-2 text-xs font-semibold text-[#28764d]"><Icon name="check" size={15}/>Resolution recorded</h3><p className="mt-2 text-sm leading-relaxed text-[#526c5a]">{complaint.resolution}</p></div>}</Panel>

      <Panel className="overflow-hidden"><div className="border-b border-border p-5 sm:px-6"><h2 className="text-sm font-bold text-ink">Case activity</h2><p className="mt-1 text-xs text-muted">Investigation, ownership, escalation, and resolution history.</p></div><div className="divide-y divide-[#edf0ed]">{complaint.events.map((event, index) => <div key={event.id} className="flex gap-3.5 p-5 sm:px-6"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${index === 0 ? "bg-brand-soft text-brand" : "bg-page text-muted"}`}><Icon name={event.label.toLowerCase().includes("assign") ? "users" : event.label.toLowerCase().includes("resolv") || event.label.toLowerCase().includes("clos") ? "check" : event.label.toLowerCase().includes("escal") ? "arrow" : "message"} size={15}/></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="text-xs font-semibold text-ink">{event.label}</h3><time className="text-[10px] text-muted">{event.at}</time></div><p className="mt-1 text-xs leading-relaxed text-[#66746d]">{event.note}</p><p className="mt-1.5 text-[10px] text-muted">by {event.actor}</p></div></div>)}</div></Panel>
    </div>

    <div className="space-y-5"><Panel className="p-5 sm:p-6"><h2 className="text-sm font-bold text-ink">Case management</h2><label htmlFor="complaint-owner" className="mb-1.5 mt-5 block text-xs font-semibold text-[#30443b]">Case owner</label><select id="complaint-owner" value={complaint.assignedEmployeeId} disabled={!canEdit} onChange={(event) => assignEmployee(event.target.value)} className="h-10 w-full rounded-lg border border-border bg-white px-3 text-xs text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 disabled:bg-page"><option value="">Unassigned</option>{eligibleEmployees.map((employee) => <option key={employee.id} value={employee.id}>{employee.name} · {employee.role}</option>)}</select><div className="mt-2 text-[10px] text-muted">{assignedEmployee ? `Owned by ${assignedEmployee.name} · ${assignedEmployee.team}` : "Assign an active employee to investigate."}</div><label htmlFor="complaint-status" className="mb-1.5 mt-5 block text-xs font-semibold text-[#30443b]">Case status</label><select value={complaint.status} disabled={!nextStatuses[complaint.status].length} id="complaint-status" onChange={(event) => changeStatus(event.target.value as ComplaintStatus)} className="h-10 w-full rounded-lg border border-border bg-white px-3 text-xs font-semibold text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 disabled:bg-page"><option>{complaint.status}</option>{nextStatuses[complaint.status].map((status) => <option key={status}>{status}</option>)}</select>{message && <p role="alert" className="mt-3 rounded-lg bg-[#fff5e7] p-2.5 text-xs text-[#946217]">{message}</p>}</Panel>
      {canEdit && <Panel className="p-5 sm:p-6"><h2 className="text-sm font-bold text-ink">Resolution</h2><p className="mt-1 text-xs text-muted">Record the action taken before marking this case resolved.</p><textarea value={resolution} onChange={(event) => setResolution(event.target.value)} rows={5} placeholder="Describe what was done, what was communicated to the customer, and any follow-up required." className="mt-4 w-full resize-y rounded-lg border border-border px-3 py-2.5 text-sm leading-relaxed outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/><button onClick={saveResolution} disabled={!resolution.trim()} className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"><Icon name="check" size={15}/>Save & resolve case</button><p className="mt-3 text-[10px] leading-relaxed text-muted">After resolution, close the case when the customer confirms the issue is resolved.</p></Panel>}
    </div></div>
  </>;
}

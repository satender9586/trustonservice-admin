import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Avatar, Button, Icon, MetricCard, Panel, StatusBadge } from "../../../shared/components/ui";
import type { CustomerBooking } from "../../../services/customerService";
import { formatCurrency } from "../../../shared/utils/formatters";
import { useServiceOperations } from "../../../contexts/ServiceOperationsContext";
import { useCustomerDirectory } from "../context/CustomerDirectoryContext";
import { useBookings } from "../../bookings/context/BookingContext";
import { useEmployees } from "../../employees/context/EmployeeContext";

type CustomerTab = "Overview" | "Bookings" | "Service history" | "Complaints";

function BookingTable({ bookings }: { bookings: CustomerBooking[] }) {
  if (!bookings.length) return <div className="px-5 py-12 text-center"><span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl bg-page text-muted"><Icon name="calendar" size={20}/></span><p className="text-sm font-semibold text-ink">No upcoming bookings</p><p className="mt-1 text-xs text-muted">New appointments for this customer will appear here.</p></div>;
  return <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left"><thead><tr className="border-y border-border bg-[#fafbf9] text-[10px] font-semibold uppercase tracking-[0.07em] text-muted"><th className="px-5 py-3">Booking</th><th className="px-5 py-3">Service</th><th className="px-5 py-3">Appointment</th><th className="px-5 py-3">Assigned team</th><th className="px-5 py-3">Amount</th><th className="px-5 py-3">Status</th></tr></thead><tbody>{bookings.map((booking) => <tr key={booking.id} className="border-b border-[#edf0ed] last:border-0"><td className="px-5 py-4 text-xs font-semibold text-ink">{booking.id}</td><td className="px-5 py-4 text-xs text-[#66746d]">{booking.service}</td><td className="px-5 py-4"><span className="block text-xs text-ink">{booking.scheduledAt}</span><span className="mt-1 block text-[10px] text-muted">{booking.address}</span></td><td className="px-5 py-4 text-xs text-[#66746d]">{booking.team}</td><td className="px-5 py-4 text-xs font-semibold text-ink">{formatCurrency(booking.amount)}</td><td className="px-5 py-4"><StatusBadge value={booking.status}/></td></tr>)}</tbody></table></div>;
}

function HistoryList({ visits }: { visits: { id: string; service: string; completedAt: string; team: string; amount: number; rating: number; notes: string }[] }) {
  if (!visits.length) return <div className="px-5 py-12 text-center text-sm text-muted">No completed service visits yet.</div>;
  return <div className="divide-y divide-[#edf0ed]">{visits.map((visit) => <article key={visit.id} className="flex gap-4 p-5 sm:p-6"><div className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><Icon name="wrench" size={18}/></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-sm font-semibold text-ink">{visit.service}</h3><p className="mt-1 text-xs text-muted">{visit.id} · {visit.completedAt}</p></div><span className="text-sm font-semibold text-ink">{formatCurrency(visit.amount)}</span></div><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#66746d]"><span className="inline-flex items-center gap-1.5"><Avatar initials={visit.team.split(" · ")[1]?.split(" ").map((part) => part[0]).join("") ?? "ST"} size="sm"/>{visit.team}</span><span className="inline-flex items-center gap-1 text-[#b77b27]">{Array.from({ length: 5 }, (_, index) => <span key={index} className={index < visit.rating ? "text-[#d59a3b]" : "text-[#d9dfda]"}>★</span>)}<span className="ml-1 text-muted">Customer rating</span></span></div><p className="mt-3 rounded-lg bg-[#fafbf9] px-3 py-2.5 text-xs leading-relaxed text-[#66746d]">{visit.notes}</p></div></article>)}</div>;
}

export default function CustomerDetailsPage() {
  const { customerId } = useParams();
  const { complaints } = useServiceOperations();
  const { customers, isLoading: isLoadingCustomers, error: customerError, reloadCustomers } = useCustomerDirectory();
  const { bookings } = useBookings();
  const { employees } = useEmployees();
  const customer = customers.find((item) => item.id === customerId);
  const [activeTab, setActiveTab] = useState<CustomerTab>("Overview");
  if (isLoadingCustomers && !customer) return <Panel className="p-8 text-center text-sm text-muted">Loading customer profile…</Panel>;
  if (customerError && !customer) return <Panel className="p-8 text-center"><p role="alert" className="text-sm text-[#9b4038]">{customerError}</p><Button className="mt-4" onClick={() => void reloadCustomers()}>Retry</Button></Panel>;
  if (!customer) return <Navigate to="/customers" replace/>;
  const customerComplaints = complaints.filter((complaint) => complaint.customerId === customer.id);
  const recordBookings = bookings.filter((booking) => booking.customerId === customer.id).map((booking): CustomerBooking => {
    const assigned = employees.find((employee) => employee.id === booking.assignedEmployeeId);
    return { id: booking.id, service: booking.serviceName, scheduledAt: booking.scheduledAt, address: `${booking.address}, ${booking.area}`, team: assigned ? `${assigned.team} · ${assigned.name}` : "Not assigned", amount: booking.total, status: booking.status };
  });
  const allCustomerBookings = [...recordBookings, ...customer.upcomingBookings.filter((booking) => !recordBookings.some((record) => record.id === booking.id))];
  const recordedServiceVisits = bookings.filter((booking) => booking.customerId === customer.id && booking.status === "Completed").map((booking) => {
    const assigned = employees.find((employee) => employee.id === booking.assignedEmployeeId);
    return { id: booking.id, service: booking.serviceName, completedAt: booking.scheduledAt, team: assigned ? `${assigned.team} · ${assigned.name}` : "Team not recorded", amount: booking.total, rating: 0, notes: booking.customerNotes || "Completed service booking." };
  });
  const allServiceVisits = [...recordedServiceVisits, ...customer.serviceHistory.filter((visit) => !recordedServiceVisits.some((record) => record.id === visit.id))];
  const completedBookingCount = bookings.filter((booking) => booking.customerId === customer.id && booking.status === "Completed").length;
  const tabs: CustomerTab[] = ["Overview", "Bookings", "Service history", "Complaints"];
  const initials = customer.name.split(" ").map((part) => part[0]).slice(0, 2).join("");

  return <>
    <div className="mb-5"><Link to="/customers" className="inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-brand"><Icon name="chevron" size={15} className="rotate-180"/>Customer directory</Link></div>
    <Panel className="mb-5 p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="flex items-center gap-4"><Avatar initials={initials} size="md" tone="green"/><div><div className="flex flex-wrap items-center gap-2"><h1 className="font-heading text-xl font-bold tracking-[-0.04em] text-ink sm:text-2xl">{customer.name}</h1><StatusBadge value={customer.status}/><span className="rounded-full bg-[#f4f0ff] px-2.5 py-1 text-[11px] font-semibold text-[#705db0]">{customer.segment}</span></div><p className="mt-1.5 text-xs text-muted">Customer ID <span className="font-semibold text-[#66746d]">{customer.id}</span><span className="mx-2">·</span>Customer since {customer.joinedAt}</p></div></div>
        <div className="flex flex-wrap gap-2"><a href={`mailto:${customer.email}`}><Button variant="secondary"><Icon name="message" size={16}/>Email customer</Button></a><a href={`tel:${customer.phone.replaceAll(" ", "")}`}><Button><Icon name="users" size={16}/>Call customer</Button></a></div>
      </div>
      <div className="mt-5 grid gap-3 border-t border-border pt-4 text-xs sm:grid-cols-2 lg:grid-cols-4"><div><span className="block text-[10px] font-semibold uppercase tracking-wide text-muted">Email</span><a className="mt-1 block truncate font-medium text-brand hover:underline" href={`mailto:${customer.email}`}>{customer.email}</a></div><div><span className="block text-[10px] font-semibold uppercase tracking-wide text-muted">Phone</span><a className="mt-1 block font-medium text-ink" href={`tel:${customer.phone.replaceAll(" ", "")}`}>{customer.phone}</a></div><div><span className="block text-[10px] font-semibold uppercase tracking-wide text-muted">Service address</span><span className="mt-1 block font-medium text-ink">{customer.area}, {customer.city}</span></div><div><span className="block text-[10px] font-semibold uppercase tracking-wide text-muted">Preferred contact</span><span className="mt-1 block font-medium text-ink">{customer.preferredContact}</span></div></div>
    </Panel>

    <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Lifetime value" value={formatCurrency(customer.lifetimeValue)} change="Total paid to date" tone="green" icon="wallet"/>
      <MetricCard label="Completed bookings" value={String(completedBookingCount)} change={`${customer.cancelledBookings} cancelled`} tone="blue" icon="check"/>
      <MetricCard label="Average rating" value={`${customer.averageRating.toFixed(1)} / 5`} change="From completed services" tone="amber" icon="star"/>
      <MetricCard label="Outstanding balance" value={formatCurrency(customer.outstandingBalance)} change={customer.outstandingBalance ? "Payment due" : "Account settled"} tone={customer.outstandingBalance ? "red" : "green"} icon="wallet"/>
    </div>

    <Panel className="overflow-hidden">
      <div className="flex gap-6 overflow-x-auto border-b border-border px-5 sm:px-6">{tabs.map((tab) => <button key={tab} onClick={() => setActiveTab(tab)} className={`relative shrink-0 py-4 text-xs font-semibold transition ${activeTab === tab ? "text-brand after:absolute after:inset-x-0 after:bottom-[-1px] after:h-0.5 after:bg-brand" : "text-muted hover:text-ink"}`}>{tab}{tab === "Bookings" && <span className="ml-2 rounded-full bg-page px-1.5 py-0.5 text-[10px] text-muted">{allCustomerBookings.length}</span>}{tab === "Service history" && <span className="ml-2 rounded-full bg-page px-1.5 py-0.5 text-[10px] text-muted">{allServiceVisits.length}</span>}{tab === "Complaints" && <span className="ml-2 rounded-full bg-page px-1.5 py-0.5 text-[10px] text-muted">{customerComplaints.length}</span>}</button>)}</div>
      {activeTab === "Overview" && <div className="grid gap-0 xl:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
        <div className="border-b border-border p-5 sm:p-6 xl:border-b-0 xl:border-r"><div className="mb-4 flex items-center justify-between"><div><h2 className="text-sm font-bold text-ink">Bookings</h2><p className="mt-1 text-xs text-muted">Scheduled services for this customer</p></div><button onClick={() => setActiveTab("Bookings")} className="text-xs font-semibold text-brand hover:underline">View all</button></div><BookingTable bookings={allCustomerBookings.slice(0, 5)}/></div>
        <div className="p-5 sm:p-6"><div className="mb-4 flex items-center justify-between"><div><h2 className="text-sm font-bold text-ink">Recent service history</h2><p className="mt-1 text-xs text-muted">Latest completed visits</p></div><button onClick={() => setActiveTab("Service history")} className="text-xs font-semibold text-brand hover:underline">View all</button></div><HistoryList visits={allServiceVisits.slice(0, 2)}/></div>
      </div>}
      {activeTab === "Bookings" && <><div className="p-5 sm:px-6"><h2 className="text-sm font-bold text-ink">Bookings</h2><p className="mt-1 text-xs text-muted">Scheduled services, assigned teams, and service locations.</p></div><BookingTable bookings={allCustomerBookings}/></>}
      {activeTab === "Service history" && <><div className="p-5 sm:px-6"><h2 className="text-sm font-bold text-ink">Completed service history</h2><p className="mt-1 text-xs text-muted">Completed jobs, assigned staff, charges, ratings, and service notes.</p></div><HistoryList visits={allServiceVisits}/></>}
      {activeTab === "Complaints" && <><div className="p-5 sm:px-6"><h2 className="text-sm font-bold text-ink">Complaint history</h2><p className="mt-1 text-xs text-muted">Customer issues remain connected to their related booking and service.</p></div>{customerComplaints.length ? <div className="divide-y divide-[#edf0ed]">{customerComplaints.map((complaint) => <Link key={complaint.id} to={`/complaints/${complaint.id}`} className="flex flex-wrap items-center justify-between gap-3 p-5 transition hover:bg-[#fafbf9] sm:px-6"><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-ink">{complaint.title}</span><span className="mt-1 block text-[10px] text-muted">{complaint.id} · {complaint.category} · {complaint.serviceName}{complaint.bookingId ? ` · ${complaint.bookingId}` : ""}</span></span><span className="flex items-center gap-3"><StatusBadge value={complaint.status}/><Icon name="chevron" size={15} className="text-muted"/></span></Link>)}</div> : <div className="px-5 py-14 text-center"><span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl bg-page text-muted"><Icon name="message" size={20}/></span><p className="text-sm font-semibold text-ink">No complaints recorded</p><p className="mt-1 text-xs text-muted">Any future service issue will be added to this customer history.</p></div>}</>}
    </Panel>

    {activeTab === "Overview" && <div className="mt-5 grid gap-5 lg:grid-cols-2">
      <Panel className="p-5 sm:p-6"><h2 className="text-sm font-bold text-ink">Customer details</h2><div className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">{[["Full name", customer.name], ["Customer ID", customer.id], ["Email address", customer.email], ["Phone number", customer.phone], ["Alternate phone", customer.alternatePhone], ["Joined on", customer.joinedAt], ["Customer source", customer.source], ["Preferred contact", customer.preferredContact]].map(([label, value]) => <div key={label}><span className="block text-[10px] font-semibold uppercase tracking-wide text-muted">{label}</span><span className="mt-1 block text-xs font-medium text-ink">{value}</span></div>)}</div></Panel>
      <div className="space-y-5"><Panel className="p-5 sm:p-6"><h2 className="text-sm font-bold text-ink">Primary service address</h2><div className="mt-3 flex gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"><Icon name="wrench" size={17}/></span><div><p className="text-xs font-medium leading-relaxed text-ink">{customer.address}<br/>{customer.area}, {customer.city} {customer.postalCode}</p><p className="mt-2 text-[10px] text-muted">Default address for new bookings</p></div></div></Panel><Panel className="p-5 sm:p-6"><h2 className="text-sm font-bold text-ink">Internal customer note</h2><p className="mt-3 rounded-lg bg-[#fafbf9] p-3 text-xs leading-relaxed text-[#66746d]">{customer.internalNote}</p><p className="mt-3 text-[10px] text-muted">Only visible to your team</p></Panel></div>
    </div>}
  </>;
}

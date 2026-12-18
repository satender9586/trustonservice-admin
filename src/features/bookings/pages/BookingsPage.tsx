import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon, MetricCard, PageHeader, Panel } from "../../../shared/components/ui";
import { BookingCreateDialog } from "../components/BookingCreateDialog";
import { BookingTable } from "../components/BookingTable";
import { createBooking as createBookingRequest } from "../api/bookingApi";
import { useBookings } from "../context/BookingContext";
import { useEmployees } from "../../employees/context/EmployeeContext";
import { useCustomerDirectory } from "../../customers/context/CustomerDirectoryContext";
import type { BookingStatus, CreateBookingPayload } from "../types/booking";

const bookingStatuses: ("All statuses" | BookingStatus)[] = ["All statuses", "Requested", "Pending", "Confirmed", "Assigned", "In progress", "Completed", "Reopened", "Rescheduled", "Cancelled"];
export default function BookingsPage() {
  const { bookings, updateBooking, isLoading, error, reloadBookings } = useBookings();
  const { reloadCustomers } = useCustomerDirectory();
  const { employees } = useEmployees();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<(typeof bookingStatuses)[number]>("All statuses");
  const [paymentFilter, setPaymentFilter] = useState("All payments");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);
  const [formError, setFormError] = useState("");
  const activeStatuses: BookingStatus[] = ["Requested", "Pending", "Confirmed", "Assigned", "In progress", "Reopened", "Rescheduled"];
  const visibleBookings = useMemo(() => bookings.filter((booking) => {
    const values = [booking.reference ?? "", booking.id, booking.customerName, booking.customerPhone, booking.serviceName, booking.area, booking.assignedEmployeeId];
    return values.some((value) => value.toLowerCase().includes(query.toLowerCase()))
      && (statusFilter === "All statuses" || booking.status === statusFilter)
      && (paymentFilter === "All payments" || booking.paymentStatus === paymentFilter);
  }), [bookings, paymentFilter, query, statusFilter]);
  const activeCount = bookings.filter((booking) => activeStatuses.includes(booking.status)).length;
  const unassignedCount = bookings.filter((booking) => activeStatuses.includes(booking.status) && !booking.assignedEmployeeId).length;
  const paymentDue = bookings.filter((booking) => ["Unpaid", "Pending", "Partially paid"].includes(booking.paymentStatus)).length;
  const today = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(new Date());
  const todayBookings = bookings.filter((booking) => booking.scheduledAt.startsWith(today)).length;
  const assignBooking = (bookingId: string, employeeId: string) => {
    const employee = employees.find((item) => item.id === employeeId);
    const booking = bookings.find((item) => item.id === bookingId);
    if (!booking) return;
    if (!employeeId) {
      updateBooking(bookingId, { assignedEmployeeId: "", status: booking.status === "Assigned" ? "Confirmed" : booking.status }, "Aarav Mehta", "Technician unassigned", "The employee assignment was removed from the booking queue.");
      return;
    }
    if (!employee) return;
    updateBooking(bookingId, { assignedEmployeeId: employeeId, status: "Assigned" }, "Aarav Mehta", "Technician assigned", `${employee.name} (${employee.id}) was assigned from the booking queue. Booking moved to Assigned.`);
  };

  const closeCreateDialog = () => {
    if (isCreatingBooking) return;
    setShowCreateDialog(false);
    setFormError("");
  };

  const submitBooking = async (payload: CreateBookingPayload) => {
    setIsCreatingBooking(true);
    setFormError("");
    try {
      await createBookingRequest(payload);
      setShowCreateDialog(false);
      await Promise.all([reloadBookings(), reloadCustomers()]);
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "Could not create the booking.");
    } finally {
      setIsCreatingBooking(false);
    }
  };

  return <>
    <PageHeader title="Booking operations" description="Record customer requests and phone bookings, coordinate schedules, and assign field teams." action="Create booking" onAction={() => setShowCreateDialog(true)} />
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Today's appointments" value={String(todayBookings)} change={today} tone="blue" icon="calendar"/>
      <MetricCard label="Active bookings" value={String(activeCount)} change="Across all service stages" tone="green" icon="briefcase"/>
      <MetricCard label="Unassigned" value={String(unassignedCount)} change="Needs team assignment" tone={unassignedCount ? "amber" : "green"} icon="users"/>
      <MetricCard label="Payment outstanding" value={String(paymentDue)} change="Bookings need collection" tone={paymentDue ? "red" : "green"} icon="wallet"/>
    </div>

    <Panel className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:px-6"><div><h2 className="text-sm font-bold text-ink">Booking queue</h2><p className="mt-1 text-xs text-muted">{visibleBookings.length} of {bookings.length} bookings · Open a booking to manage its status and assignee</p></div><span className="rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold text-brand">{bookings.length} records</span></div>
      <div className="grid gap-3 border-y border-border bg-[#fcfdfc] p-4 md:grid-cols-[minmax(240px,1fr)_190px_190px] sm:px-6">
        <label className="relative min-w-0"><Icon name="search" size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa59e]"/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search booking, customer, service, or area" className="h-10 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-sm outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as (typeof bookingStatuses)[number])} aria-label="Filter by booking status" className="h-10 rounded-lg border border-border bg-white px-3 text-xs font-medium text-ink outline-none focus:border-brand"><option>All statuses</option>{bookingStatuses.slice(1).map((status) => <option key={status}>{status}</option>)}</select>
        <select value={paymentFilter} onChange={(event) => setPaymentFilter(event.target.value)} aria-label="Filter by payment status" className="h-10 rounded-lg border border-border bg-white px-3 text-xs font-medium text-ink outline-none focus:border-brand"><option>All payments</option><option>Paid</option><option>Pending</option><option>Unpaid</option><option>Partially paid</option><option>Refunded</option></select>
      </div>
      <BookingTable bookings={visibleBookings} employees={employees} isLoading={isLoading} error={error} onRetry={() => void reloadBookings()} onOpenBooking={(id) => navigate(`/bookings/${id}`)} onAssignBooking={assignBooking}/>
      <div className="border-t border-border px-5 py-3 text-xs text-muted sm:px-6">Booking records are loaded from the bookings service.</div>
    </Panel>
    <BookingCreateDialog open={showCreateDialog} isSubmitting={isCreatingBooking} error={formError} onClose={closeCreateDialog} onSubmit={submitBooking}/>
  </>;
}

import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, Button, Dialog, Icon, MetricCard, PageHeader, Panel, StatusBadge } from "../../../shared/components/ui";
import { formatCurrency } from "../../../shared/utils/formatters";
import { useBookings } from "../context/BookingContext";
import { useEmployees } from "../../employees/context/EmployeeContext";
import { useServiceCatalog } from "../../services/context/ServiceCatalogContext";
import { useCustomerDirectory } from "../../customers/context/CustomerDirectoryContext";
import type { Booking, BookingStatus } from "../../../services/bookingService";

const bookingStatuses: ("All statuses" | BookingStatus)[] = ["All statuses", "Requested", "Confirmed", "Assigned", "In progress", "Completed", "Reopened", "Rescheduled", "Cancelled"];
const initials = (name: string) => name.split(" ").map((part) => part[0]).slice(0, 2).join("");
const inputStyle = "h-10 w-full rounded-lg border border-border bg-white px-3 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10";
const labelStyle = "mb-1.5 block text-xs font-semibold text-[#30443b]";
const todayInput = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export default function BookingsPage() {
  const { bookings, addBooking, updateBooking } = useBookings();
  const { employees } = useEmployees();
  const { services } = useServiceCatalog();
  const { customers, addCustomer } = useCustomerDirectory();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<(typeof bookingStatuses)[number]>("All statuses");
  const [paymentFilter, setPaymentFilter] = useState("All payments");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [taxRate, setTaxRate] = useState(18);
  const [discount, setDiscount] = useState(0);
  const [formError, setFormError] = useState("");
  const selectedCustomer = customers.find((customer) => customer.id === selectedCustomerId);
  const selectedService = services.find((service) => service.id === selectedServiceId && service.status === "Active");
  const subtotal = selectedService?.startingPrice ?? 0;
  const taxAmount = Math.round(subtotal * taxRate / 100);
  const total = Math.max(0, subtotal + taxAmount - discount);
  const activeStatuses: BookingStatus[] = ["Requested", "Confirmed", "Assigned", "In progress", "Reopened", "Rescheduled"];
  const visibleBookings = useMemo(() => bookings.filter((booking) => {
    const values = [booking.id, booking.customerName, booking.customerPhone, booking.serviceName, booking.area, booking.assignedEmployeeId];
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

  const resetCreateForm = () => {
    setShowCreateDialog(false);
    setSelectedCustomerId("");
    setSelectedServiceId("");
    setTaxRate(18);
    setDiscount(0);
    setFormError("");
  };

  const createBooking = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const source = String(form.get("source"));
    const customerId = String(form.get("customerId"));
    const service = services.find((item) => item.id === String(form.get("serviceId")) && item.status === "Active");
    const newPhone = String(form.get("newCustomerPhone") ?? "").trim();
    const existingCaller = newPhone ? customers.find((item) => item.phone.replace(/\D/g, "") === newPhone.replace(/\D/g, "")) : undefined;
    const customer = customerId === "__new__" ? existingCaller ?? addCustomer({
      name: String(form.get("newCustomerName")).trim(),
      email: String(form.get("newCustomerEmail")).trim(),
      phone: newPhone,
      address: String(form.get("address")).trim(),
      area: String(form.get("area")).trim(),
      city: String(form.get("city")).trim(),
      postalCode: String(form.get("postalCode")).trim(),
      source,
      preferredContact: "Phone call",
    }) : customers.find((item) => item.id === customerId);
    if (!customer || !service) {
      setFormError("Select a customer and an active service to continue.");
      return;
    }
    const scheduledDate = String(form.get("scheduledDate"));
    const scheduledTime = String(form.get("scheduledTime"));
    const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
    const employeeId = String(form.get("employeeId") ?? "");
    const employee = employees.find((item) => item.id === employeeId);
    const bookingStatus = String(form.get("status")) as "Requested" | "Confirmed";
    const paymentStatus = String(form.get("paymentStatus")) as Booking["paymentStatus"];
    const booking = addBooking({
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      serviceId: service.id,
      serviceName: service.name,
      category: service.category,
      status: employee ? "Assigned" : bookingStatus,
      priority: String(form.get("priority")) as Booking["priority"],
      requestedAt: new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }),
      scheduledAt,
      durationMinutes: service.durationMinutes,
      address: String(form.get("address")).trim(),
      area: String(form.get("area")).trim(),
      city: String(form.get("city")).trim(),
      postalCode: String(form.get("postalCode")).trim(),
      accessInstructions: String(form.get("accessInstructions")).trim(),
      customerNotes: String(form.get("customerNotes")).trim(),
      internalNotes: String(form.get("internalNotes")).trim(),
      assignedEmployeeId: employee?.id ?? "",
      subtotal,
      tax: taxAmount,
      discount,
      total,
      paymentStatus,
      paymentMethod: String(form.get("paymentMethod")),
      source,
    });
    resetCreateForm();
    navigate(`/bookings/${booking.id}`);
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
      <div className="overflow-x-auto"><table className="w-full min-w-[1160px] border-collapse text-left"><thead><tr className="border-b border-border bg-[#fafbf9]">{["Booking", "Customer", "Service", "Schedule", "Assignee", "Amount & payment", "Status"].map((heading) => <th key={heading} className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.07em] text-muted">{heading}</th>)}</tr></thead><tbody>{visibleBookings.length ? visibleBookings.map((booking, index) => {
        const assignedEmployee = employees.find((employee) => employee.id === booking.assignedEmployeeId);
        return <tr key={booking.id} role="link" tabIndex={0} aria-label={`View booking ${booking.id} for ${booking.customerName}`} onClick={() => navigate(`/bookings/${booking.id}`)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); navigate(`/bookings/${booking.id}`); } }} className="cursor-pointer border-b border-[#edf0ed] last:border-0 hover:bg-[#f6faf7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand">
          <td className="px-5 py-4"><span className="block text-xs font-semibold text-brand">{booking.id}</span><span className="mt-1 block text-[10px] text-muted">Requested {booking.requestedAt.split(",")[0]}</span></td>
          <td className="px-5 py-4"><div className="flex items-center gap-2.5"><Avatar initials={initials(booking.customerName)} tone={(["green", "blue", "amber", "rose"] as const)[index % 4]} size="sm"/><div><span className="block text-xs font-semibold text-ink">{booking.customerName}</span><span className="mt-1 block text-[10px] text-muted">{booking.customerPhone}</span></div></div></td>
          <td className="px-5 py-4"><span className="block max-w-48 truncate text-xs font-medium text-ink">{booking.serviceName}</span><span className="mt-1 block text-[10px] text-muted">{booking.category}</span></td>
          <td className="px-5 py-4"><span className="block text-xs font-medium text-ink">{booking.scheduledAt.split(",").slice(0, -1).join(",")}</span><span className="mt-1 block text-[10px] text-muted">{booking.scheduledAt.split(",").at(-1)?.trim()} · {booking.area}</span></td>
          <td className="px-5 py-4">{["Confirmed", "Assigned"].includes(booking.status) ? <select aria-label={`Assign ${booking.id} to an employee`} value={booking.assignedEmployeeId} onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()} onChange={(event) => assignBooking(booking.id, event.target.value)} className="max-w-52 rounded-lg border border-border bg-white px-2 py-2 text-[11px] font-medium text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"><option value="">{assignedEmployee ? "Unassign employee" : "Select an employee"}</option>{employees.filter((employee) => employee.status === "Active" || employee.id === booking.assignedEmployeeId).map((employee) => <option key={employee.id} value={employee.id}>{employee.name} · {employee.team}</option>)}</select> : assignedEmployee ? <div className="flex items-center gap-2"><Avatar initials={initials(assignedEmployee.name)} tone="blue" size="sm"/><div><span className="block text-xs font-medium text-ink">{assignedEmployee.name}</span><span className="mt-1 block text-[10px] text-muted">{assignedEmployee.team} team</span></div></div> : <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff5e7] px-2.5 py-1 text-[10px] font-semibold text-[#ab6a12]"><Icon name="users" size={12}/>Unassigned</span>}</td>
          <td className="px-5 py-4"><span className="block text-xs font-semibold text-ink">{formatCurrency(booking.total)}</span><span className="mt-1 block"><StatusBadge value={booking.paymentStatus}/></span></td>
          <td className="px-5 py-4"><StatusBadge value={booking.status}/>{booking.priority !== "Normal" && <span className="ml-1.5"><StatusBadge value={booking.priority}/></span>}</td>
        </tr>;
      }) : <tr><td colSpan={7} className="px-5 py-14 text-center text-sm text-muted">No bookings match these filters.</td></tr>}</tbody></table></div>
      <div className="border-t border-border px-5 py-3 text-xs text-muted sm:px-6">Booking and assignment updates are saved in this browser for the prototype.</div>
    </Panel>
    <Dialog open={showCreateDialog} title="Create a booking" description="Add a customer request with a complete schedule, service, assignment, and payment record." onClose={resetCreateForm} className="max-w-4xl">
      <form onSubmit={createBooking} className="space-y-6">
        <section><div className="mb-3"><h3 className="text-sm font-bold text-ink">Customer & service</h3><p className="mt-1 text-xs text-muted">Choose a customer and active service. Customer contact details and service pricing will be filled in automatically.</p></div><div className="grid gap-4 sm:grid-cols-2">
          <label><span className={labelStyle}>Customer <span className="text-[#c35d51]">*</span></span><select required name="customerId" value={selectedCustomerId} onChange={(event) => setSelectedCustomerId(event.target.value)} className={inputStyle}><option value="">Select an existing customer</option><option value="__new__">+ Add new customer / phone booking</option>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · {customer.id}</option>)}</select></label>
          <label><span className={labelStyle}>Service <span className="text-[#c35d51]">*</span></span><select required name="serviceId" value={selectedServiceId} onChange={(event) => { const service = services.find((item) => item.id === event.target.value); setSelectedServiceId(event.target.value); setTaxRate(service?.taxRate ?? 18); setDiscount(0); }} className={inputStyle}><option value="">Select an active service</option>{services.filter((service) => service.status === "Active").map((service) => <option key={service.id} value={service.id}>{service.name} · {service.category}</option>)}</select></label>
          {selectedCustomer && <div key={selectedCustomer.id} className="grid gap-4 sm:col-span-2 sm:grid-cols-2"><label><span className={labelStyle}>Customer email</span><input readOnly value={selectedCustomer.email} className={`${inputStyle} bg-page text-muted`}/></label><label><span className={labelStyle}>Customer phone</span><input readOnly value={selectedCustomer.phone} className={`${inputStyle} bg-page text-muted`}/></label><label><span className={labelStyle}>Service address <span className="text-[#c35d51]">*</span></span><input required name="address" defaultValue={selectedCustomer.address} className={inputStyle}/></label><label><span className={labelStyle}>Area <span className="text-[#c35d51]">*</span></span><input required name="area" defaultValue={selectedCustomer.area} className={inputStyle}/></label><label><span className={labelStyle}>City <span className="text-[#c35d51]">*</span></span><input required name="city" defaultValue={selectedCustomer.city} className={inputStyle}/></label><label><span className={labelStyle}>Postal code</span><input name="postalCode" defaultValue={selectedCustomer.postalCode} className={inputStyle}/></label></div>}
          {selectedCustomerId === "__new__" && <div className="grid gap-4 rounded-xl border border-dashed border-border p-4 sm:col-span-2 sm:grid-cols-2"><div className="sm:col-span-2"><h4 className="text-xs font-bold text-ink">New caller details</h4><p className="mt-1 text-[11px] text-muted">A customer profile will be created and linked to this booking.</p></div><label><span className={labelStyle}>Customer name <span className="text-[#c35d51]">*</span></span><input required name="newCustomerName" autoComplete="name" className={inputStyle}/></label><label><span className={labelStyle}>Phone number <span className="text-[#c35d51]">*</span></span><input required type="tel" name="newCustomerPhone" autoComplete="tel" className={inputStyle}/></label><label className="sm:col-span-2"><span className={labelStyle}>Email address</span><input type="email" name="newCustomerEmail" autoComplete="email" className={inputStyle}/></label><label><span className={labelStyle}>Service address <span className="text-[#c35d51]">*</span></span><input required name="address" autoComplete="street-address" className={inputStyle}/></label><label><span className={labelStyle}>Area <span className="text-[#c35d51]">*</span></span><input required name="area" className={inputStyle}/></label><label><span className={labelStyle}>City <span className="text-[#c35d51]">*</span></span><input required name="city" autoComplete="address-level2" className={inputStyle}/></label><label><span className={labelStyle}>Postal code</span><input name="postalCode" autoComplete="postal-code" className={inputStyle}/></label></div>}
        </div>{selectedService && <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 rounded-lg bg-brand-soft px-3 py-2.5 text-xs text-[#526258]"><span><strong className="text-ink">{selectedService.durationMinutes} min</strong> estimated duration</span><span><strong className="text-ink">{selectedService.category}</strong> category</span><span>Starting at <strong className="text-ink">{formatCurrency(selectedService.startingPrice)}</strong></span></div>}</section>

        <section className="border-t border-border pt-5"><div className="mb-3"><h3 className="text-sm font-bold text-ink">Schedule & dispatch</h3><p className="mt-1 text-xs text-muted">Confirm the appointment window and optionally assign an available employee.</p></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label><span className={labelStyle}>Appointment date <span className="text-[#c35d51]">*</span></span><input required min={todayInput()} type="date" name="scheduledDate" className={inputStyle}/></label>
          <label><span className={labelStyle}>Start time <span className="text-[#c35d51]">*</span></span><input required type="time" name="scheduledTime" className={inputStyle}/></label>
          <label><span className={labelStyle}>Booking status</span><select name="status" className={inputStyle}><option value="Requested">Requested · needs confirmation</option><option value="Confirmed">Confirmed</option></select></label>
          <label><span className={labelStyle}>Assign employee</span><select name="employeeId" className={inputStyle}><option value="">Leave unassigned</option>{employees.filter((employee) => employee.status === "Active").map((employee) => <option key={employee.id} value={employee.id}>{employee.name} · {employee.role} · {employee.team}</option>)}</select></label>
          <label><span className={labelStyle}>Priority</span><select name="priority" className={inputStyle}><option>Normal</option><option>High</option><option>Urgent</option></select></label>
          <label><span className={labelStyle}>Booking source</span><select name="source" className={inputStyle}><option>Direct call</option><option>Walk-in</option><option>WhatsApp</option><option>Admin entry</option><option>Partner referral</option></select></label>
        </div></section>

        <section className="border-t border-border pt-5"><div className="mb-3"><h3 className="text-sm font-bold text-ink">Service notes & access</h3><p className="mt-1 text-xs text-muted">Capture details the field team needs, plus internal-only handling notes.</p></div><div className="grid gap-4 sm:grid-cols-2"><label><span className={labelStyle}>Arrival and access instructions</span><textarea name="accessInstructions" rows={2} placeholder="Gate access, parking, call-ahead request…" className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></label><label><span className={labelStyle}>Customer service notes</span><textarea name="customerNotes" rows={2} placeholder="Issue description, requested work, preferences…" className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></label><label className="sm:col-span-2"><span className={labelStyle}>Internal notes <span className="font-normal text-muted">(admin only)</span></span><textarea name="internalNotes" rows={2} placeholder="Dispatch instructions or internal context…" className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></label></div></section>

        <section className="border-t border-border pt-5"><div className="mb-3"><h3 className="text-sm font-bold text-ink">Estimate & payment</h3><p className="mt-1 text-xs text-muted">Price starts from the selected service and can be adjusted for this booking.</p></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><div className="rounded-lg bg-page p-3"><span className="text-[10px] font-semibold uppercase tracking-wide text-muted">Service subtotal</span><p className="mt-1 text-sm font-bold text-ink">{formatCurrency(subtotal)}</p></div><label><span className={labelStyle}>Tax rate (%)</span><input type="number" min="0" max="100" value={taxRate} onChange={(event) => setTaxRate(Math.max(0, Number(event.target.value)))} className={inputStyle}/></label><label><span className={labelStyle}>Discount (₹)</span><input type="number" min="0" max={subtotal + taxAmount} value={discount} onChange={(event) => setDiscount(Math.max(0, Number(event.target.value)))} className={inputStyle}/></label><div className="rounded-lg bg-brand-soft p-3"><span className="text-[10px] font-semibold uppercase tracking-wide text-[#526258]">Estimated total</span><p className="mt-1 text-sm font-bold text-brand">{formatCurrency(total)}</p></div><label><span className={labelStyle}>Payment status</span><select name="paymentStatus" className={inputStyle}><option>Unpaid</option><option>Pending</option><option>Partially paid</option><option>Paid</option></select></label><label><span className={labelStyle}>Payment method</span><select name="paymentMethod" className={inputStyle}><option>Pay after service</option><option>Cash</option><option>UPI</option><option>Card</option><option>Bank transfer</option></select></label></div></section>
        {formError && <p role="alert" className="rounded-lg bg-[#fff0ee] px-3 py-2 text-xs font-medium text-[#bf564b]">{formError}</p>}
        <div className="flex flex-col-reverse justify-end gap-2 border-t border-border pt-4 sm:flex-row"><Button variant="secondary" onClick={resetCreateForm}>Cancel</Button><Button type="submit"><Icon name="plus" size={16}/>Create booking</Button></div>
      </form>
    </Dialog>
  </>;
}

import { Avatar, Icon, StatusBadge } from "../../../shared/components/ui";
import type { Employee } from "../../../services/employeeService";
import type { Booking } from "../types/booking";

type BookingTableProps = {
  bookings: Booking[];
  employees: Employee[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onOpenBooking: (bookingId: string) => void;
  onAssignBooking: (bookingId: string, employeeId: string) => void;
};

const initials = (name: string) => name.split(" ").map((part) => part[0]).slice(0, 2).join("");

export function BookingTable({ bookings, employees, isLoading, error, onRetry, onOpenBooking, onAssignBooking }: BookingTableProps) {
  return <>
    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0d6d3] bg-[#fff7f6] px-5 py-3 text-xs text-[#9b4038] sm:px-6"><span>{error}</span><button type="button" onClick={onRetry} className="rounded-lg border border-[#e6c4c0] bg-white px-3 py-2 text-xs font-semibold text-[#9b4038] hover:bg-[#fff0ee]">{isLoading ? "Loading…" : "Retry"}</button></div>}
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1160px] border-collapse text-left">
        <thead><tr className="border-b border-border bg-[#fafbf9]">{["Booking", "Customer", "Service", "Schedule", "Assignee", "Status"].map((heading) => <th key={heading} className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.07em] text-muted">{heading}</th>)}</tr></thead>
        <tbody>
          {isLoading ? <tr><td colSpan={6} className="px-5 py-14 text-center text-sm text-muted">Loading bookings…</td></tr> : bookings.length ? bookings.map((booking) => {
            const assignedEmployee = employees.find((employee) => employee.id === booking.assignedEmployeeId);
            return <tr key={booking.id} role="link" tabIndex={0} aria-label={`View booking ${booking.reference || booking.id} for ${booking.customerName}`} onClick={() => onOpenBooking(booking.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpenBooking(booking.id); } }} className="cursor-pointer border-b border-[#edf0ed] last:border-0 hover:bg-[#f6faf7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand">
              <td className="px-5 py-4"><span className="block text-xs font-semibold text-brand">{booking.reference || booking.id}</span><span className="mt-1 block text-[10px] text-muted">Requested {booking.requestedAt.split(",")[0]}</span></td>
              <td className="px-5 py-4"><span className="block text-xs font-semibold text-ink">{booking.customerName}</span><span className="mt-1 block text-[10px] text-muted">{booking.customerPhone || "—"}</span></td>
              <td className="px-5 py-4"><span className="block max-w-48 truncate text-xs font-medium text-ink">{booking.serviceName}</span><span className="mt-1 block text-[10px] text-muted">{booking.category}</span></td>
              <td className="px-5 py-4"><span className="block text-xs font-medium text-ink">{booking.scheduledAt.split(",").slice(0, -1).join(",")}</span><span className="mt-1 block text-[10px] text-muted">{booking.scheduledAt.split(",").at(-1)?.trim()} · {booking.area}</span></td>
              <td className="px-5 py-4">{["Confirmed", "Assigned"].includes(booking.status) ? <select aria-label={`Assign ${booking.id} to an employee`} value={booking.assignedEmployeeId} onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()} onChange={(event) => onAssignBooking(booking.id, event.target.value)} className="max-w-52 rounded-lg border border-border bg-white px-2 py-2 text-[11px] font-medium text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"><option value="">{assignedEmployee ? "Unassign employee" : "Select an employee"}</option>{employees.filter((employee) => employee.status === "Active" || employee.id === booking.assignedEmployeeId).map((employee) => <option key={employee.id} value={employee.id}>{employee.name} · {employee.team}</option>)}</select> : assignedEmployee ? <div className="flex items-center gap-2"><Avatar initials={initials(assignedEmployee.name)} tone="blue" size="sm"/><div><span className="block text-xs font-medium text-ink">{assignedEmployee.name}</span><span className="mt-1 block text-[10px] text-muted">{assignedEmployee.team} team</span></div></div> : <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff5e7] px-2.5 py-1 text-[10px] font-semibold text-[#ab6a12]"><Icon name="users" size={12}/>Unassigned</span>}</td>
              <td className="px-5 py-4"><StatusBadge value={booking.status}/>{booking.priority !== "Normal" && <span className="ml-1.5"><StatusBadge value={booking.priority}/></span>}</td>
            </tr>;
          }) : <tr><td colSpan={6} className="px-5 py-14 text-center text-sm text-muted">{error ? "Bookings could not be loaded." : "No bookings match these filters."}</td></tr>}
        </tbody>
      </table>
    </div>
  </>;
}

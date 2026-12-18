import { Avatar, StatusBadge } from "../../../shared/components/ui";
import { formatCurrency } from "../../../shared/utils/formatters";
import type { Customer } from "../../../services/customerService";

type CustomerTableProps = {
  customers: Customer[];
  isLoading: boolean;
  error: string | null;
  onOpenCustomer: (customerId: string) => void;
};

const initials = (name: string) => name.split(" ").map((part) => part[0]).slice(0, 2).join("");

export function CustomerTable({ customers, isLoading, error, onOpenCustomer }: CustomerTableProps) {
  return <div className="overflow-x-auto">
    <table className="w-full min-w-[1050px] border-collapse text-left">
      <thead><tr className="border-y border-border bg-[#fafbf9]">{["Customer", "Contact", "Location", "Bookings", "Lifetime value", "Last service", "Status"].map((heading) => <th key={heading} className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.07em] text-muted">{heading}</th>)}</tr></thead>
      <tbody>
        {isLoading ? <tr><td colSpan={7} className="px-5 py-14 text-center text-sm text-muted">Loading customers…</td></tr> : customers.length ? customers.map((customer, index) => <tr key={customer.id} role="link" tabIndex={0} aria-label={`View complete profile and service history for ${customer.name}`} onClick={() => onOpenCustomer(customer.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpenCustomer(customer.id); } }} className="cursor-pointer border-b border-[#edf0ed] last:border-0 hover:bg-[#f6faf7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand">
          <td className="px-5 py-4"><span className="flex w-fit items-center gap-3"><Avatar initials={initials(customer.name)} tone={(["green", "blue", "amber", "rose", "green"] as const)[index % 5]}/><span><span className="block text-sm font-semibold text-ink">{customer.name}</span><span className="mt-0.5 block text-[10px] text-muted">{customer.customerNumber || customer.id} · {customer.segment}</span></span></span></td>
          <td className="px-5 py-4"><span className="block text-xs text-ink">{customer.phone || "—"}</span><span className="mt-1 block text-[10px] text-muted">{customer.email || "No email"}</span></td>
          <td className="px-5 py-4"><span className="block text-xs text-ink">{customer.area || "—"}</span><span className="mt-1 block text-[10px] text-muted">{customer.city || "—"} · {customer.postalCode || "—"}</span></td>
          <td className="px-5 py-4"><span className="text-xs font-semibold text-ink">{customer.bookingCount ?? customer.completedBookings}</span><span className="ml-1 text-[10px] text-muted">bookings</span></td>
          <td className="px-5 py-4 text-xs font-semibold text-ink">{formatCurrency(customer.lifetimeValue)}</td>
          <td className="px-5 py-4"><span className="block max-w-40 truncate text-xs text-ink">{customer.serviceHistory[0]?.service ?? "No completed service"}</span><span className="mt-1 block text-[10px] text-muted">{customer.serviceHistory[0]?.completedAt ?? "—"}</span></td>
          <td className="px-5 py-4"><StatusBadge value={customer.status}/></td>
        </tr>) : <tr><td colSpan={7} className="px-5 py-14 text-center text-sm text-muted">{error ? "Customers could not be loaded." : "No customers match your search."}</td></tr>}
      </tbody>
    </table>
  </div>;
}

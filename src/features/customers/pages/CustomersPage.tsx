import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, Button, Icon, MetricCard, PageHeader, Panel, StatusBadge } from "../../../shared/components/ui";
import { useCustomerDirectory } from "../context/CustomerDirectoryContext";
import { formatCurrency } from "../../../shared/utils/formatters";

const initials = (name: string) => name.split(" ").map((part) => part[0]).slice(0, 2).join("");

export default function CustomersPage() {
  const navigate = useNavigate();
  const { customers } = useCustomerDirectory();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All customers");
  const activeCount = customers.filter((customer) => customer.status === "Active").length;
  const repeatCount = customers.filter((customer) => customer.completedBookings > 1).length;
  const averageLifetimeValue = customers.length ? customers.reduce((sum, customer) => sum + customer.lifetimeValue, 0) / customers.length : 0;
  const visibleCustomers = useMemo(() => customers.filter((customer) => {
    const matchesQuery = [customer.id, customer.name, customer.email, customer.phone, customer.area].some((value) => value.toLowerCase().includes(query.toLowerCase()));
    return matchesQuery && (status === "All customers" || customer.status === status);
  }), [query, status]);
  const exportCustomers = () => {
    const rows = [["Customer ID", "Name", "Email", "Phone", "Area", "Bookings", "Lifetime value", "Status"], ...visibleCustomers.map((customer) => [customer.id, customer.name, customer.email, customer.phone, customer.area, String(customer.completedBookings), String(customer.lifetimeValue), customer.status])];
    const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "haven-customers.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return <>
    <PageHeader title="Customer management" description="View customer profiles, contact details, and complete service history." />
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Total customers" value={customers.length.toLocaleString("en-IN")} change="Saved customer profiles" tone="green" icon="users" />
      <MetricCard label="Active customers" value={activeCount.toLocaleString("en-IN")} change="Current active profiles" tone="blue" icon="check" />
      <MetricCard label="Repeat customers" value={customers.length ? `${Math.round(repeatCount / customers.length * 100)}%` : "0%"} change={`${repeatCount} with repeat services`} tone="amber" icon="chart" />
      <MetricCard label="Lifetime value" value={formatCurrency(averageLifetimeValue)} change="Average per customer" tone="green" icon="wallet" />
    </div>

    <Panel className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-6">
        <div><h2 className="text-sm font-bold text-ink">Customer directory</h2><p className="mt-1 text-xs text-muted">{visibleCustomers.length} of {customers.length} profiles · Select a customer to view their full record</p></div>
        <Button variant="secondary" className="!h-9" onClick={exportCustomers}><Icon name="download" size={16} />Export CSV</Button>
      </div>
      <div className="flex flex-col gap-3 border-t border-border bg-[#fcfdfc] p-4 sm:flex-row sm:items-center sm:px-6">
        <label className="relative min-w-0 flex-1"><Icon name="search" size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa59e]"/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, customer ID, email, phone, or area" className="h-10 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-sm outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
        <label className="flex h-10 items-center gap-2 rounded-lg border border-border bg-white px-3 text-xs text-muted"><Icon name="filter" size={16}/><span className="sr-only">Filter by status</span><select value={status} onChange={(event) => setStatus(event.target.value)} className="bg-transparent text-xs font-semibold text-ink outline-none"><option>All customers</option><option>Active</option><option>New</option><option>Inactive</option></select></label>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] border-collapse text-left">
          <thead><tr className="border-y border-border bg-[#fafbf9]">{["Customer", "Contact", "Location", "Bookings", "Lifetime value", "Last service", "Status"].map((heading) => <th key={heading} className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.07em] text-muted">{heading}</th>)}</tr></thead>
          <tbody>{visibleCustomers.length ? visibleCustomers.map((customer, index) => <tr key={customer.id} role="link" tabIndex={0} aria-label={`View complete profile and service history for ${customer.name}`} onClick={() => navigate(`/customers/${customer.id}`)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); navigate(`/customers/${customer.id}`); } }} className="cursor-pointer border-b border-[#edf0ed] last:border-0 hover:bg-[#f6faf7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand">
            <td className="px-5 py-4"><span className="flex w-fit items-center gap-3"><Avatar initials={initials(customer.name)} tone={(["green", "blue", "amber", "rose", "green"] as const)[index % 5]}/><span><span className="block text-sm font-semibold text-ink">{customer.name}</span><span className="mt-0.5 block text-[10px] text-muted">{customer.id} · {customer.segment}</span></span></span></td>
            <td className="px-5 py-4"><span className="block text-xs text-ink">{customer.phone}</span><span className="mt-1 block text-[10px] text-muted">{customer.email}</span></td>
            <td className="px-5 py-4"><span className="block text-xs text-ink">{customer.area}</span><span className="mt-1 block text-[10px] text-muted">{customer.city} · {customer.postalCode}</span></td>
            <td className="px-5 py-4"><span className="text-xs font-semibold text-ink">{customer.completedBookings}</span><span className="ml-1 text-[10px] text-muted">completed</span></td>
            <td className="px-5 py-4 text-xs font-semibold text-ink">{formatCurrency(customer.lifetimeValue)}</td>
            <td className="px-5 py-4"><span className="block max-w-40 truncate text-xs text-ink">{customer.serviceHistory[0]?.service ?? "No completed service"}</span><span className="mt-1 block text-[10px] text-muted">{customer.serviceHistory[0]?.completedAt ?? "—"}</span></td>
            <td className="px-5 py-4"><StatusBadge value={customer.status}/></td>
          </tr>) : <tr><td colSpan={7} className="px-5 py-14 text-center text-sm text-muted">No customers match your search.</td></tr>}</tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-border px-5 py-3.5 sm:px-6"><span className="text-xs text-muted">Showing {visibleCustomers.length} customer profiles</span><span className="text-[10px] text-muted">Sample data · API connection pending</span></div>
    </Panel>
  </>;
}

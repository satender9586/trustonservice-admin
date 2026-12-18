import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Icon, MetricCard, PageHeader, Panel } from "../../../shared/components/ui";
import { formatCurrency } from "../../../shared/utils/formatters";
import { createCustomer as createCustomerRequest } from "../api/customerApi";
import { CustomerCreateDialog } from "../components/CustomerCreateDialog";
import { CustomerTable } from "../components/CustomerTable";
import { useCustomerDirectory } from "../context/CustomerDirectoryContext";
import type { CreateCustomerPayload } from "../types/customer";

export default function CustomersPage() {
  const navigate = useNavigate();
  const { customers, isLoading, error, reloadCustomers } = useCustomerDirectory();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All customers");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isCreatingCustomer, setIsCreatingCustomer] = useState(false);
  const [createError, setCreateError] = useState("");
  const activeCount = customers.filter((customer) => customer.status === "Active").length;
  const repeatCount = customers.filter((customer) => (customer.bookingCount ?? customer.completedBookings) > 1).length;
  const averageLifetimeValue = customers.length ? customers.reduce((sum, customer) => sum + customer.lifetimeValue, 0) / customers.length : 0;
  const visibleCustomers = customers.filter((customer) => {
    const matchesQuery = [customer.customerNumber || customer.id, customer.name, customer.email, customer.phone, customer.area].some((value) => value.toLowerCase().includes(query.toLowerCase()));
    return matchesQuery && (status === "All customers" || customer.status === status);
  });

  const exportCustomers = () => {
    const rows = [["Customer ID", "Name", "Email", "Phone", "Area", "Bookings", "Lifetime value", "Status"], ...visibleCustomers.map((customer) => [customer.customerNumber || customer.id, customer.name, customer.email, customer.phone, customer.area, String(customer.bookingCount ?? customer.completedBookings), String(customer.lifetimeValue), customer.status])];
    const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "haven-customers.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const closeCreateDialog = () => {
    if (isCreatingCustomer) return;
    setIsCreateDialogOpen(false);
    setCreateError("");
  };

  const submitCustomer = async (payload: CreateCustomerPayload) => {
    setIsCreatingCustomer(true);
    setCreateError("");
    try {
      await createCustomerRequest(payload);
      setIsCreateDialogOpen(false);
      await reloadCustomers();
    } catch (cause) {
      setCreateError(cause instanceof Error ? cause.message : "Could not create the customer.");
    } finally {
      setIsCreatingCustomer(false);
    }
  };

  return <>
    <PageHeader title="Customer management" description="View customer profiles, contact details, and complete service history." action="Create customer" onAction={() => { setCreateError(""); setIsCreateDialogOpen(true); }} />
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Total customers" value={customers.length.toLocaleString("en-IN")} change="Saved customer profiles" tone="green" icon="users" />
      <MetricCard label="Active customers" value={activeCount.toLocaleString("en-IN")} change="Current active profiles" tone="blue" icon="check" />
      <MetricCard label="Repeat customers" value={customers.length ? `${Math.round(repeatCount / customers.length * 100)}%` : "0%"} change={`${repeatCount} with repeat services`} tone="amber" icon="chart" />
      <MetricCard label="Lifetime value" value={formatCurrency(averageLifetimeValue)} change="Average per customer" tone="green" icon="wallet" />
    </div>

    <Panel className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-6">
        <div><h2 className="text-sm font-bold text-ink">Customer directory</h2><p className="mt-1 text-xs text-muted">{visibleCustomers.length} of {customers.length} profiles · Select a customer to view their full record</p></div>
        <div className="flex items-center gap-2">{error && <Button variant="secondary" className="!h-9" onClick={() => void reloadCustomers()}>Retry</Button>}<Button variant="secondary" className="!h-9" onClick={exportCustomers}><Icon name="download" size={16} />Export CSV</Button></div>
      </div>
      {error && <p role="alert" className="border-t border-[#f0d6d3] bg-[#fff7f6] px-5 py-3 text-xs text-[#9b4038] sm:px-6">{error}</p>}
      <div className="flex flex-col gap-3 border-t border-border bg-[#fcfdfc] p-4 sm:flex-row sm:items-center sm:px-6">
        <label className="relative min-w-0 flex-1"><Icon name="search" size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa59e]"/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, customer ID, email, phone, or area" className="h-10 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-sm outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
        <label className="flex h-10 items-center gap-2 rounded-lg border border-border bg-white px-3 text-xs text-muted"><Icon name="filter" size={16}/><span className="sr-only">Filter by status</span><select value={status} onChange={(event) => setStatus(event.target.value)} className="bg-transparent text-xs font-semibold text-ink outline-none"><option>All customers</option><option>Active</option><option>New</option><option>Inactive</option></select></label>
      </div>
      <CustomerTable customers={visibleCustomers} isLoading={isLoading} error={error} onOpenCustomer={(customerId) => navigate(`/customers/${customerId}`)}/>
      <div className="flex items-center justify-between border-t border-border px-5 py-3.5 sm:px-6"><span className="text-xs text-muted">Showing {visibleCustomers.length} customer profiles</span><span className="text-[10px] text-muted">Customer data from API</span></div>
    </Panel>
    <CustomerCreateDialog open={isCreateDialogOpen} isSubmitting={isCreatingCustomer} error={createError} onClose={closeCreateDialog} onSubmit={submitCustomer}/>
  </>;
}

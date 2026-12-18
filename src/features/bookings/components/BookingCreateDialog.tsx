import { useEffect, useState, type FormEvent } from "react";
import { Button, Dialog } from "../../../shared/components/ui";
import { useCustomerDirectory } from "../../customers/context/CustomerDirectoryContext";
import type { CreateBookingPayload } from "../types/booking";

type BookingCreateDialogProps = {
  open: boolean;
  isSubmitting: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (payload: CreateBookingPayload) => Promise<void>;
};

const inputStyle = "h-10 w-full rounded-lg border border-border bg-white px-3 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10";
const labelStyle = "mb-1.5 block text-xs font-semibold text-[#30443b]";

export function BookingCreateDialog({ open, isSubmitting, error, onClose, onSubmit }: BookingCreateDialogProps) {
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const { customers, isLoading: isLoadingCustomers, error: customerError, reloadCustomers } = useCustomerDirectory();
  const selectedCustomer = customers.find((customer) => customer.id === selectedCustomerId);

  useEffect(() => {
    if (!open) setSelectedCustomerId("");
  }, [open]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    const form = new FormData(event.currentTarget);
    const scheduleAt = String(form.get("scheduleAt"));

    const customer = selectedCustomer ? {
      firstName: selectedCustomer.firstName || selectedCustomer.name.split(/\s+/)[0] || "",
      lastname: selectedCustomer.lastname || selectedCustomer.name.split(/\s+/).slice(1).join(" "),
      email: selectedCustomer.email,
      phone: selectedCustomer.phone,
    } : {
      firstName: String(form.get("firstName")).trim(),
      lastname: String(form.get("lastname")).trim(),
      email: String(form.get("email")).trim(),
      phone: String(form.get("phone")).trim(),
    };

    void onSubmit({
      customer,
      category: String(form.get("category")).trim(),
      service: String(form.get("service")).trim(),
      scheduleAt: new Date(scheduleAt).toISOString(),
      address: String(form.get("address")).trim(),
      amount: Number(form.get("amount")),
      notes: String(form.get("notes")).trim(),
    });
  };

  return <Dialog open={open} title="Create a booking" description="Enter the customer, service, and appointment details." onClose={onClose} className="max-w-2xl">
    <form onSubmit={handleSubmit} className="space-y-5">
      <section><h3 className="mb-3 text-sm font-bold text-ink">Customer details</h3><div className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2"><span className={labelStyle}>Customer *</span><select required name="customerId" value={selectedCustomerId} onChange={(event) => setSelectedCustomerId(event.target.value)} className={inputStyle}><option value="">{isLoadingCustomers ? "Loading customers…" : "Select a customer"}</option><option value="__new__">+ Enter a new customer</option>{customers.filter((customer) => customer.status === "Active").map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · {customer.phone}</option>)}</select></label>
        {selectedCustomer && <div className="sm:col-span-2 grid gap-4 sm:grid-cols-2"><label><span className={labelStyle}>Email</span><input readOnly value={selectedCustomer.email} className={`${inputStyle} bg-page text-muted`}/></label><label><span className={labelStyle}>Phone</span><input readOnly value={selectedCustomer.phone} className={`${inputStyle} bg-page text-muted`}/></label></div>}
        {selectedCustomerId === "__new__" && <>
          <label><span className={labelStyle}>First name *</span><input required name="firstName" autoComplete="given-name" className={inputStyle}/></label>
          <label><span className={labelStyle}>Last name *</span><input required name="lastname" autoComplete="family-name" className={inputStyle}/></label>
          <label><span className={labelStyle}>Email *</span><input required type="email" name="email" autoComplete="email" className={inputStyle}/></label>
          <label><span className={labelStyle}>Phone *</span><input required type="tel" name="phone" autoComplete="tel" className={inputStyle}/></label>
        </>}
        {customerError && <div role="alert" className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#fff7f6] px-3 py-2 text-xs text-[#9b4038]"><span>{customerError}</span><button type="button" onClick={() => void reloadCustomers()} className="font-semibold underline">Retry</button></div>}
      </div></section>

      <section className="border-t border-border pt-5"><h3 className="mb-3 text-sm font-bold text-ink">Service & appointment</h3><div className="grid gap-4 sm:grid-cols-2">
        <label><span className={labelStyle}>Category ID *</span><input required name="category" placeholder="Category ID" className={inputStyle}/></label>
        <label><span className={labelStyle}>Service ID *</span><input required name="service" placeholder="Service ID" className={inputStyle}/></label>
        <label><span className={labelStyle}>Schedule *</span><input required type="datetime-local" name="scheduleAt" className={inputStyle}/></label>
        <label><span className={labelStyle}>Amount *</span><input required type="number" min="0" step="0.01" name="amount" className={inputStyle}/></label>
        <label className="sm:col-span-2"><span className={labelStyle}>Address *</span><input required name="address" autoComplete="street-address" className={inputStyle}/></label>
        <label className="sm:col-span-2"><span className={labelStyle}>Notes</span><textarea name="notes" rows={3} className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
      </div></section>

      {error && <p role="alert" className="rounded-lg bg-[#fff0ee] px-3 py-2 text-xs font-medium text-[#bf564b]">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-border pt-4"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit">{isSubmitting ? "Creating…" : "Create booking"}</Button></div>
    </form>
  </Dialog>;
}

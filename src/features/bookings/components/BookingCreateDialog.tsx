import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Button, Dialog, Icon } from "../../../shared/components/ui";
import { useCustomerDirectory } from "../../customers/context/CustomerDirectoryContext";
import { useActiveServices } from "../../services/hooks/useActiveServices";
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
const emptyAddress = {
  label: "home" as const,
  line: "",
  line2: "",
  area: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  landmark: "",
  instructions: "",
};

export function BookingCreateDialog({ open, isSubmitting, error, onClose, onSubmit }: BookingCreateDialogProps) {
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [addressForm, setAddressForm] = useState(emptyAddress);
  const { customers, isLoading: isLoadingCustomers, error: customerError, reloadCustomers } = useCustomerDirectory();
  const { services, isLoading: isLoadingServices, error: serviceError, reloadServices } = useActiveServices(open);
  const selectedCustomer = customers.find((customer) => customer.id === selectedCustomerId);
  const categories = useMemo(() => Array.from(new Map(services.map((service) => [service.categoryId, service.categoryName])).entries()), [services]);
  const availableServices = services.filter((service) => service.categoryId === selectedCategoryId);
  const selectedService = availableServices.find((service) => service.id === selectedServiceId);

  useEffect(() => {
    if (!open) {
      setSelectedCustomerId("");
      setSelectedCategoryId("");
      setSelectedServiceId("");
      setAddressForm(emptyAddress);
    }
  }, [open]);

  useEffect(() => {
    if (!selectedCustomer) {
      setAddressForm(emptyAddress);
      return;
    }

    const savedAddress = selectedCustomer.savedAddresses?.find((address) => address.isDefault)
      ?? selectedCustomer.savedAddresses?.[0];
    setAddressForm({
      label: savedAddress?.label ?? "home",
      line: savedAddress?.line || (selectedCustomer.address === "—" ? "" : selectedCustomer.address),
      line2: savedAddress?.line2 ?? "",
      area: savedAddress?.area || (selectedCustomer.area === "—" ? "" : selectedCustomer.area),
      city: savedAddress?.city || (selectedCustomer.city === "—" ? "" : selectedCustomer.city),
      state: savedAddress?.state ?? "",
      pincode: savedAddress?.pincode ?? selectedCustomer.postalCode,
      country: savedAddress?.country || "India",
      landmark: savedAddress?.landmark ?? "",
      instructions: savedAddress?.instructions ?? "",
    });
  }, [selectedCustomer]);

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
      category: selectedCategoryId,
      service: selectedServiceId,
      scheduleAt: new Date(scheduleAt).toISOString(),
      address: {
        ...addressForm,
        line: addressForm.line.trim(),
        line2: addressForm.line2.trim(),
        area: addressForm.area.trim(),
        city: addressForm.city.trim(),
        state: addressForm.state.trim(),
        pincode: addressForm.pincode.trim(),
        country: addressForm.country.trim(),
        landmark: addressForm.landmark.trim(),
        instructions: addressForm.instructions.trim(),
      },
      amount: Number(form.get("amount")),
      notes: String(form.get("notes")).trim(),
    });
  };

  return <Dialog open={open} title="Create a booking" description="Add the customer, service, schedule, and visit address." onClose={onClose} className="max-w-4xl">
    <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
      <section className="rounded-xl border border-border bg-[#fcfdfc] p-4 sm:p-5"><div className="mb-4 flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-soft text-brand"><Icon name="users" size={17}/></span><div><h3 className="text-sm font-bold text-ink">Customer details</h3><p className="mt-0.5 text-[11px] text-muted">Choose an existing customer or enter a new one.</p></div></div><div className="grid gap-4 sm:grid-cols-2">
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

      <section className="rounded-xl border border-border bg-[#fcfdfc] p-4 sm:p-5"><div className="mb-4 flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#edf5ff] text-[#3975bd]"><Icon name="calendar" size={17}/></span><div><h3 className="text-sm font-bold text-ink">Service & appointment</h3><p className="mt-0.5 text-[11px] text-muted">Select the work, appointment time, and service address.</p></div></div><div className="grid gap-4 sm:grid-cols-2">
        <label><span className={labelStyle}>Category *</span><select required value={selectedCategoryId} onChange={(event) => { setSelectedCategoryId(event.target.value); setSelectedServiceId(""); }} className={inputStyle}><option value="">{isLoadingServices ? "Loading categories…" : "Select a category"}</option>{categories.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
        <label><span className={labelStyle}>Service *</span><select required value={selectedServiceId} onChange={(event) => setSelectedServiceId(event.target.value)} disabled={!selectedCategoryId} className={`${inputStyle} disabled:cursor-not-allowed disabled:bg-page`}><option value="">{selectedCategoryId ? "Select a service" : "Select a category first"}</option>{availableServices.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}</select></label>
        {selectedService && <p className="-mt-2 text-[11px] text-muted sm:col-span-2">Selected service: <span className="font-semibold text-[#526258]">{selectedService.name}</span></p>}
        {serviceError && <div role="alert" className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#fff7f6] px-3 py-2 text-xs text-[#9b4038]"><span>{serviceError}</span><button type="button" onClick={() => void reloadServices()} className="font-semibold underline">Retry</button></div>}
        <label><span className={labelStyle}>Schedule *</span><input required type="datetime-local" name="scheduleAt" className={inputStyle}/></label>
        <label><span className={labelStyle}>Amount *</span><input required type="number" min="0" step="0.01" name="amount" className={inputStyle}/></label>
        <div className="sm:col-span-2 rounded-xl border border-[#e7ece8] bg-white p-4 sm:p-5">
          <div className="mb-3"><h4 className="text-xs font-bold text-ink">Service address</h4><p className="mt-1 text-[11px] text-muted">This address is saved to the customer profile and linked to the booking.</p></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label><span className={labelStyle}>Address label *</span><select value={addressForm.label} onChange={(event) => setAddressForm((current) => ({ ...current, label: event.target.value as typeof current.label }))} className={inputStyle}><option value="home">Home</option><option value="office">Office</option><option value="other">Other</option></select></label>
            <label><span className={labelStyle}>Address line *</span><input required value={addressForm.line} onChange={(event) => setAddressForm((current) => ({ ...current, line: event.target.value }))} autoComplete="address-line1" placeholder="House / flat and street" className={inputStyle}/></label>
            <label><span className={labelStyle}>Address line 2</span><input value={addressForm.line2} onChange={(event) => setAddressForm((current) => ({ ...current, line2: event.target.value }))} autoComplete="address-line2" placeholder="Apartment, suite, floor" className={inputStyle}/></label>
            <label><span className={labelStyle}>Area / locality *</span><input required value={addressForm.area} onChange={(event) => setAddressForm((current) => ({ ...current, area: event.target.value }))} placeholder="Area or locality" className={inputStyle}/></label>
            <label><span className={labelStyle}>City *</span><input required value={addressForm.city} onChange={(event) => setAddressForm((current) => ({ ...current, city: event.target.value }))} autoComplete="address-level2" className={inputStyle}/></label>
            <label><span className={labelStyle}>State *</span><input required value={addressForm.state} onChange={(event) => setAddressForm((current) => ({ ...current, state: event.target.value }))} autoComplete="address-level1" className={inputStyle}/></label>
            <label><span className={labelStyle}>PIN code *</span><input required value={addressForm.pincode} onChange={(event) => setAddressForm((current) => ({ ...current, pincode: event.target.value }))} autoComplete="postal-code" className={inputStyle}/></label>
            <label><span className={labelStyle}>Country *</span><input required value={addressForm.country} onChange={(event) => setAddressForm((current) => ({ ...current, country: event.target.value }))} autoComplete="country-name" className={inputStyle}/></label>
            <label className="sm:col-span-2"><span className={labelStyle}>Landmark</span><input value={addressForm.landmark} onChange={(event) => setAddressForm((current) => ({ ...current, landmark: event.target.value }))} placeholder="Nearby landmark" className={inputStyle}/></label>
            <label className="sm:col-span-2"><span className={labelStyle}>Access instructions</span><textarea value={addressForm.instructions} onChange={(event) => setAddressForm((current) => ({ ...current, instructions: event.target.value }))} rows={2} placeholder="Gate, parking, or entry instructions" className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
          </div>
        </div>
        <label className="sm:col-span-2"><span className={labelStyle}>Notes</span><textarea name="notes" rows={3} className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
      </div></section>

      {error && <p role="alert" className="rounded-lg bg-[#fff0ee] px-3 py-2 text-xs font-medium text-[#bf564b]">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-border pt-4"><Button variant="secondary" onClick={onClose} disabled={isSubmitting}>Cancel</Button><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Creating booking…" : "Create booking"}</Button></div>
    </form>
  </Dialog>;
}

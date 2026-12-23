import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Button, Dialog } from "../../../shared/components/ui";
import { useActiveServices } from "../../services/hooks/useActiveServices";
import type { Lead, UpdateLeadPayload } from "../types/lead";

type LeadEditDialogProps = {
  open: boolean;
  lead: Lead | null;
  isSubmitting: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (leadId: string, payload: UpdateLeadPayload) => Promise<void>;
};

const inputClass = "h-10 w-full rounded-lg border border-border bg-white px-3 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10";
const labelClass = "mb-1.5 block text-xs font-semibold text-[#30443b]";

export function LeadEditDialog({ open, lead, isSubmitting, error, onClose, onSubmit }: LeadEditDialogProps) {
  const [categoryId, setCategoryId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const { services, isLoading, error: serviceError, reloadServices } = useActiveServices(open);
  const categories = useMemo(() => Array.from(new Map(services.map((service) => [service.categoryId, service.categoryName])).entries()), [services]);
  const availableServices = services.filter((service) => service.categoryId === categoryId);

  useEffect(() => {
    if (!open || !lead) {
      setCategoryId("");
      setServiceId("");
      return;
    }
    const matchedService = services.find((service) => service.id === lead.serviceId || service.name.toLowerCase() === lead.serviceInterest.toLowerCase());
    const matchedCategoryId = lead.categoryId || matchedService?.categoryId || services.find((service) => service.categoryName.toLowerCase() === lead.categoryName?.toLowerCase())?.categoryId || "";
    setCategoryId(matchedCategoryId);
    setServiceId(lead.serviceId || matchedService?.id || "");
  }, [lead, open, services]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!lead || !categoryId || !serviceId || isSubmitting) return;
    const form = new FormData(event.currentTarget);
    void onSubmit(lead.id, {
      firstname: String(form.get("firstname")).trim(),
      lastname: String(form.get("lastname")).trim(),
      email: String(form.get("email")).trim(),
      phone: String(form.get("phone")).trim(),
      category: categoryId,
      services: serviceId,
      description: String(form.get("description")).trim(),
    });
  };

  if (!lead) return null;
  const [firstName = "", ...lastNameParts] = lead.name.trim().split(/\s+/);

  return <Dialog open={open} title="Edit lead" description="Update contact details and service interest for this unconverted lead." onClose={onClose} className="max-w-2xl">
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className={labelClass}>First name *</span><input required name="firstname" defaultValue={firstName} className={inputClass}/></label>
        <label><span className={labelClass}>Last name *</span><input required name="lastname" defaultValue={lastNameParts.join(" ")} className={inputClass}/></label>
        <label><span className={labelClass}>Email *</span><input required type="email" name="email" defaultValue={lead.email} className={inputClass}/></label>
        <label><span className={labelClass}>Phone *</span><input required type="tel" name="phone" defaultValue={lead.phone} className={inputClass}/></label>
        <label><span className={labelClass}>Category *</span><select required value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setServiceId(""); }} className={inputClass}><option value="">{isLoading ? "Loading categories…" : "Select a category"}</option>{categories.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
        <label><span className={labelClass}>Service *</span><select required value={serviceId} onChange={(event) => setServiceId(event.target.value)} disabled={!categoryId} className={`${inputClass} disabled:cursor-not-allowed disabled:bg-page`}><option value="">Select a service</option>{availableServices.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}</select></label>
        <label className="sm:col-span-2"><span className={labelClass}>Description *</span><textarea required name="description" rows={3} defaultValue={lead.notes} className="w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
      </div>
      {serviceError && <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#fff7f6] px-3 py-2 text-xs text-[#9b4038]"><span>{serviceError}</span><button type="button" onClick={() => void reloadServices()} className="font-semibold underline">Retry</button></div>}
      {error && <p role="alert" className="rounded-lg bg-[#fff0ee] px-3 py-2 text-xs font-medium text-[#bf564b]">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-border pt-4"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit">{isSubmitting ? "Saving…" : "Save changes"}</Button></div>
    </form>
  </Dialog>;
}

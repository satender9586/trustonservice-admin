import { useEffect, useState, type FormEvent } from "react";
import { Button, Dialog } from "../../../shared/components/ui";
import { useActiveServices } from "../../services/hooks/useActiveServices";
import type { CreateLeadPayload } from "../types/lead";

type LeadCreateDialogProps = {
  open: boolean;
  isSubmitting: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (payload: CreateLeadPayload) => Promise<void>;
};

const inputClass = "h-10 w-full rounded-lg border border-border bg-white px-3 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10";
const labelClass = "mb-1.5 block text-xs font-semibold text-[#30443b]";

export function LeadCreateDialog({ open, isSubmitting, error, onClose, onSubmit }: LeadCreateDialogProps) {
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const { services, isLoading, error: serviceError, reloadServices } = useActiveServices(open);
  const selectedService = services.find((service) => service.id === selectedServiceId);

  useEffect(() => {
    if (!open) setSelectedServiceId("");
  }, [open]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !selectedService) return;
    const form = new FormData(event.currentTarget);
    void onSubmit({
      firstname: String(form.get("firstname")).trim(),
      lastname: String(form.get("lastname")).trim(),
      email: String(form.get("email")).trim(),
      phone: String(form.get("phone")).trim(),
      category: selectedService.categoryId,
      services: selectedService.id,
      description: String(form.get("description")).trim(),
    });
  };

  return <Dialog open={open} title="Add a lead" description="Capture contact details and select an active service of interest." onClose={onClose} className="max-w-2xl">
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className={labelClass}>First name *</span><input required name="firstname" autoComplete="given-name" className={inputClass}/></label>
        <label><span className={labelClass}>Last name *</span><input required name="lastname" autoComplete="family-name" className={inputClass}/></label>
        <label><span className={labelClass}>Email *</span><input required type="email" name="email" autoComplete="email" className={inputClass}/></label>
        <label><span className={labelClass}>Phone *</span><input required type="tel" name="phone" autoComplete="tel" className={inputClass}/></label>
        <label className="sm:col-span-2"><span className={labelClass}>Service *</span><select required value={selectedServiceId} onChange={(event) => setSelectedServiceId(event.target.value)} className={inputClass}><option value="">{isLoading ? "Loading services…" : "Select an active service"}</option>{services.map((service) => <option key={service.id} value={service.id}>{service.name} · {service.categoryName}</option>)}</select></label>
        {selectedService && <p className="-mt-2 text-[11px] text-muted sm:col-span-2">Category: <span className="font-semibold text-[#526258]">{selectedService.categoryName}</span></p>}
        {serviceError && <div role="alert" className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#fff7f6] px-3 py-2 text-xs text-[#9b4038]"><span>{serviceError}</span><button type="button" onClick={() => void reloadServices()} className="font-semibold underline">Retry</button></div>}
        <label className="sm:col-span-2"><span className={labelClass}>Description *</span><textarea required name="description" rows={3} placeholder="Describe the customer’s enquiry" className="w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
      </div>
      {error && <p role="alert" className="rounded-lg bg-[#fff0ee] px-3 py-2 text-xs font-medium text-[#bf564b]">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-border pt-4"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit">{isSubmitting ? "Creating…" : "Create lead"}</Button></div>
    </form>
  </Dialog>;
}

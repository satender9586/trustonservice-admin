import { type FormEvent } from "react";
import { Button, Dialog } from "../../../shared/components/ui";
import type { CreateCustomerPayload } from "../types/customer";

type CustomerCreateDialogProps = {
  open: boolean;
  isSubmitting: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (payload: CreateCustomerPayload) => Promise<void>;
};

const inputStyle = "h-10 w-full rounded-lg border border-border bg-white px-3 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10";
const labelStyle = "mb-1.5 block text-xs font-semibold text-[#30443b]";

export function CustomerCreateDialog({ open, isSubmitting, error, onClose, onSubmit }: CustomerCreateDialogProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    const form = new FormData(event.currentTarget);
    const firstName = String(form.get("firstName")).trim();
    const lastname = String(form.get("lastname")).trim();
    const phone = String(form.get("phone")).trim();

    void onSubmit({
      firstName,
      lastname,
      phone,
      email: String(form.get("email")).trim(),
      source: String(form.get("source")),
      tags: String(form.get("tags")).split(",").map((tag) => tag.trim()).filter(Boolean),
      notes: String(form.get("notes")).trim(),
    });
  };

  return <Dialog open={open} title="Create customer" description="Add the customer’s contact details and preferences." onClose={onClose} className="max-w-2xl">
    <form onSubmit={handleSubmit} className="space-y-5">
      <section><h3 className="mb-3 text-sm font-bold text-ink">Customer details</h3><div className="grid gap-4 sm:grid-cols-2">
        <label><span className={labelStyle}>First name *</span><input required name="firstName" autoComplete="given-name" className={inputStyle}/></label>
        <label><span className={labelStyle}>Last name *</span><input required name="lastname" autoComplete="family-name" className={inputStyle}/></label>
        <label><span className={labelStyle}>Phone *</span><input required type="tel" name="phone" autoComplete="tel" className={inputStyle}/></label>
        <label><span className={labelStyle}>Email *</span><input required type="email" name="email" autoComplete="email" className={inputStyle}/></label>
        <label><span className={labelStyle}>Source</span><select name="source" className={inputStyle}><option value="phone">Phone</option><option value="website">Website</option><option value="referral">Referral</option><option value="walk-in">Walk-in</option><option value="other">Other</option></select></label>
        <label><span className={labelStyle}>Tags <span className="font-normal text-muted">(comma separated)</span></span><input name="tags" placeholder="repeat-customer, hvac" className={inputStyle}/></label>
        <label className="sm:col-span-2"><span className={labelStyle}>Notes</span><textarea name="notes" rows={2} placeholder="Customer preferences or notes" className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
      </div></section>

      {error && <p role="alert" className="rounded-lg bg-[#fff0ee] px-3 py-2 text-xs font-medium text-[#bf564b]">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-border pt-4"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit">{isSubmitting ? "Creating…" : "Create customer"}</Button></div>
    </form>
  </Dialog>;
}

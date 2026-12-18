import { type FormEvent } from "react";
import { Button, Dialog } from "../../../shared/components/ui";
import type { Lead } from "../types/lead";

type LeadConvertDialogProps = {
  open: boolean;
  lead: Lead | null;
  isSubmitting: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (leadId: string, notes: string) => Promise<void>;
};

export function LeadConvertDialog({ open, lead, isSubmitting, error, onClose, onSubmit }: LeadConvertDialogProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!lead || isSubmitting) return;
    const notes = String(new FormData(event.currentTarget).get("notes")).trim();
    void onSubmit(lead.id, notes);
  };

  return <Dialog open={open && Boolean(lead)} title="Convert lead to booking" description={lead ? `Create a booking from ${lead.name}'s confirmed lead.` : undefined} onClose={onClose} className="max-w-xl">
    {lead && <form onSubmit={handleSubmit} className="space-y-5">
      <div className="rounded-lg bg-[#f5faf6] p-3 text-xs leading-relaxed text-[#526c5a]">This will create a booking for <span className="font-semibold">{lead.name}</span> using the selected category and service. The lead must remain confirmed.</div>
      <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#30443b]">Booking notes <span className="font-normal text-muted">(optional)</span></span><textarea name="notes" rows={4} placeholder="Add any notes to include with the booking…" className="w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
      {error && <p role="alert" className="rounded-lg bg-[#fff0ee] px-3 py-2 text-xs font-medium text-[#bf564b]">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-border pt-4"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit">{isSubmitting ? "Converting…" : "Confirm conversion"}</Button></div>
    </form>}
  </Dialog>;
}

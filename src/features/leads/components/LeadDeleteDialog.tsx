import { Button, Dialog } from "../../../shared/components/ui";
import type { Lead } from "../types/lead";

type LeadDeleteDialogProps = {
  open: boolean;
  lead: Lead | null;
  isSubmitting: boolean;
  error: string;
  onClose: () => void;
  onConfirm: (leadId: string) => Promise<void>;
};

export function LeadDeleteDialog({ open, lead, isSubmitting, error, onClose, onConfirm }: LeadDeleteDialogProps) {
  const handleConfirm = async () => {
    if (!lead || isSubmitting) return;
    await onConfirm(lead.id);
  };

  return <Dialog open={open && Boolean(lead)} title="Delete lead" description="Delete this unconverted lead from the pipeline?" onClose={isSubmitting ? () => undefined : onClose} className="max-w-lg">
    {lead && <div className="space-y-5">
      <p className="text-sm leading-relaxed text-[#52635a]">This will delete <span className="font-semibold text-ink">{lead.name}</span> and remove it from the lead list. This action cannot be undone.</p>
      {error && <p role="alert" className="rounded-lg bg-[#fff0ee] px-3 py-2 text-xs font-medium text-[#bf564b]">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
        <Button onClick={() => void handleConfirm()} disabled={isSubmitting} className="bg-[#b7443c] hover:bg-[#9f3932]">{isSubmitting ? "Deleting…" : "Delete lead"}</Button>
      </div>
    </div>}
  </Dialog>;
}

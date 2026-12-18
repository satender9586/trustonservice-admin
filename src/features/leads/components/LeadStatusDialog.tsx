import { useEffect, useState, type FormEvent } from "react";
import { Button, Dialog } from "../../../shared/components/ui";
import type { Lead, LeadStatus } from "../types/lead";

type LeadStatusDialogProps = {
  open: boolean;
  lead: Lead | null;
  nextStatus: LeadStatus | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (leadId: string, status: LeadStatus, message: string) => Promise<void>;
};

export function LeadStatusDialog({ open, lead, nextStatus, isSubmitting, onClose, onSubmit }: LeadStatusDialogProps) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setMessage("");
      setError("");
    }
  }, [open, lead?.id, nextStatus]);

  const close = () => {
    if (isSubmitting) return;
    setMessage("");
    setError("");
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!lead || !nextStatus) return;

    const trimmedMessage = message.trim();
    if (!trimmedMessage) {
      setError("A note is required to change the lead status.");
      return;
    }

    setError("");
    try {
      await onSubmit(lead.id, nextStatus, trimmedMessage);
      setMessage("");
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update this lead status.");
    }
  };

  return (
    <Dialog
      open={open}
      title="Update lead status"
      description="Add a note explaining this status change. The note will be added to the lead history."
      onClose={close}
      className="max-w-xl"
    >
      {lead && nextStatus && <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-[#f7f9f7] p-3 text-sm">
          <span className="font-semibold text-ink">{lead.name}</span>
          <span className="text-muted">status:</span>
          <span className="text-muted">{lead.status}</span>
          <span aria-hidden="true" className="text-muted">→</span>
          <span className="font-semibold text-brand">{nextStatus}</span>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-[#30443b]">Status change note <span className="text-[#c35d51]">*</span></span>
          <textarea
            required
            rows={4}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Explain why this lead status is changing…"
            className="w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"
          />
        </label>

        {error && <p className="text-xs text-[#b7443c]" role="alert">{error}</p>}

        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button variant="secondary" onClick={close} disabled={isSubmitting}>Cancel</Button>
          <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save status change"}</Button>
        </div>
      </form>}
    </Dialog>
  );
}

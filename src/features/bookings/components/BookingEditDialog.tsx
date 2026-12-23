import { useEffect, useState, type FormEvent } from "react";
import { Button, Dialog } from "../../../shared/components/ui";
import type { Booking, BookingAddress, UpdateBookingPayload } from "../types/booking";

type BookingEditDialogProps = {
  open: boolean;
  booking: Booking | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (bookingId: string, payload: UpdateBookingPayload) => Promise<void>;
};

const inputClass = "h-10 w-full rounded-lg border border-border bg-white px-3 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10 disabled:cursor-not-allowed disabled:bg-page disabled:text-muted";
const labelClass = "mb-1.5 block text-xs font-semibold text-[#30443b]";

const emptyAddress: BookingAddress = {
  label: "home",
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

function toLocalDateTime(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

export function BookingEditDialog({ open, booking, isSubmitting, onClose, onSubmit }: BookingEditDialogProps) {
  const [scheduleAt, setScheduleAt] = useState("");
  const [address, setAddress] = useState<BookingAddress>(emptyAddress);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const isAssigned = Boolean(booking?.assignedEmployeeId);

  useEffect(() => {
    if (!open || !booking) return;
    setScheduleAt(toLocalDateTime(booking.scheduleAtValue || booking.scheduledAt));
    setAddress({
      ...emptyAddress,
      ...booking.addressDetails,
      line: booking.addressDetails?.line || (booking.address === "—" ? "" : booking.address),
      area: booking.addressDetails?.area || (booking.area === "—" ? "" : booking.area),
      city: booking.addressDetails?.city || (booking.city === "—" ? "" : booking.city),
      pincode: booking.addressDetails?.pincode || booking.postalCode || "",
    });
    setNotes(booking.customerNotes);
    setError("");
  }, [booking, open]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!booking || isSubmitting) return;

    const payload: UpdateBookingPayload = { notes: notes.trim() };
    if (!isAssigned) {
      payload.scheduleAt = new Date(scheduleAt).toISOString();
      payload.address = {
        ...address,
        line: address.line.trim(),
        line2: address.line2.trim(),
        area: address.area.trim(),
        city: address.city.trim(),
        state: address.state.trim(),
        pincode: address.pincode.trim(),
        country: address.country.trim(),
        landmark: address.landmark.trim(),
        instructions: address.instructions.trim(),
      };
    }

    setError("");
    try {
      await onSubmit(booking.id, payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update this booking.");
    }
  };

  const updateAddress = <K extends keyof BookingAddress>(key: K, value: BookingAddress[K]) => {
    setAddress((current) => ({ ...current, [key]: value }));
  };

  return <Dialog open={open && Boolean(booking)} title="Edit booking" description="Update appointment details, address, or notes." onClose={isSubmitting ? () => undefined : onClose} className="max-w-3xl">
    {booking && <form onSubmit={(event) => void handleSubmit(event)} className="space-y-5">
      {isAssigned && <p className="rounded-lg bg-[#fff8eb] px-3 py-2.5 text-xs leading-relaxed text-[#855d20]">This booking already has an employee assigned. Schedule and address are locked; notes can still be updated.</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className={labelClass}>Schedule *</span><input required type="datetime-local" value={scheduleAt} disabled={isAssigned} onChange={(event) => setScheduleAt(event.target.value)} className={inputClass}/></label>
        <label><span className={labelClass}>Address label *</span><select value={address.label} disabled={isAssigned} onChange={(event) => updateAddress("label", event.target.value as BookingAddress["label"])} className={inputClass}><option value="home">Home</option><option value="office">Office</option><option value="other">Other</option></select></label>
        <label><span className={labelClass}>Address line *</span><input required value={address.line} disabled={isAssigned} onChange={(event) => updateAddress("line", event.target.value)} className={inputClass}/></label>
        <label><span className={labelClass}>Address line 2</span><input value={address.line2} disabled={isAssigned} onChange={(event) => updateAddress("line2", event.target.value)} className={inputClass}/></label>
        <label><span className={labelClass}>Area / locality *</span><input required value={address.area} disabled={isAssigned} onChange={(event) => updateAddress("area", event.target.value)} className={inputClass}/></label>
        <label><span className={labelClass}>City *</span><input required value={address.city} disabled={isAssigned} onChange={(event) => updateAddress("city", event.target.value)} className={inputClass}/></label>
        <label><span className={labelClass}>State *</span><input required value={address.state} disabled={isAssigned} onChange={(event) => updateAddress("state", event.target.value)} className={inputClass}/></label>
        <label><span className={labelClass}>PIN code *</span><input required value={address.pincode} disabled={isAssigned} onChange={(event) => updateAddress("pincode", event.target.value)} className={inputClass}/></label>
        <label><span className={labelClass}>Country *</span><input required value={address.country} disabled={isAssigned} onChange={(event) => updateAddress("country", event.target.value)} className={inputClass}/></label>
        <label><span className={labelClass}>Landmark</span><input value={address.landmark} disabled={isAssigned} onChange={(event) => updateAddress("landmark", event.target.value)} className={inputClass}/></label>
        <label className="sm:col-span-2"><span className={labelClass}>Access instructions</span><textarea rows={2} value={address.instructions} disabled={isAssigned} onChange={(event) => updateAddress("instructions", event.target.value)} className="w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 disabled:cursor-not-allowed disabled:bg-page disabled:text-muted"/></label>
        <label className="sm:col-span-2"><span className={labelClass}>Booking notes</span><textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} className="w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
      </div>

      {error && <p role="alert" className="rounded-lg bg-[#fff0ee] px-3 py-2 text-xs font-medium text-[#bf564b]">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-border pt-4"><Button variant="secondary" onClick={onClose} disabled={isSubmitting}>Cancel</Button><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save booking"}</Button></div>
    </form>}
  </Dialog>;
}

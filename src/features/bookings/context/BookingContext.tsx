import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { confirmBooking as confirmBookingRequest, getBookings } from "../api/bookingApi";
import { patchBooking as patchBookingRequest } from "../api/bookingApi";
import type { Booking, UpdateBookingPayload } from "../types/booking";

type BookingContextValue = {
  bookings: Booking[];
  isLoading: boolean;
  error: string | null;
  reloadBookings: () => Promise<void>;
  confirmBooking: (id: string) => Promise<void>;
  editBooking: (id: string, payload: UpdateBookingPayload) => Promise<void>;
  addBooking: (booking: Omit<Booking, "id" | "events">) => Booking;
  updateBooking: (id: string, changes: Partial<Booking>, actor: string, title: string, detail: string) => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reloadBookings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setBookings(await getBookings());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load bookings.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadBookings();
  }, [reloadBookings]);

  const value = useMemo<BookingContextValue>(() => ({
    bookings,
    isLoading,
    error,
    reloadBookings,
    confirmBooking: async (id) => {
      await confirmBookingRequest(id);
      try {
        setBookings(await getBookings());
      } catch {
        const timestamp = new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
        setBookings((current) => current.map((booking) => booking.id === id
          ? { ...booking, status: "Confirmed", events: [{ id: `event-${Date.now()}`, date: timestamp, actor: "System", title: "Booking confirmed", detail: "The pending booking was confirmed." }, ...booking.events] }
          : booking));
      }
    },
    editBooking: async (id, payload) => {
      const currentBooking = bookings.find((booking) => booking.id === id);
      if (!currentBooking) throw new Error("Booking not found.");
      if (currentBooking.assignedEmployeeId && (payload.scheduleAt || payload.address)) {
        throw new Error("Schedule and address can only be changed before employee assignment.");
      }
      await patchBookingRequest(id, payload);
      try {
        setBookings(await getBookings());
      } catch {
        setBookings((current) => current.map((booking) => {
          if (booking.id !== id) return booking;
          const updatedAddress = payload.address;
          return {
            ...booking,
            ...(payload.scheduleAt ? { scheduleAtValue: payload.scheduleAt, scheduledAt: new Date(payload.scheduleAt).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) } : {}),
            ...(updatedAddress ? {
              addressDetails: updatedAddress,
              address: [updatedAddress.line, updatedAddress.line2].filter(Boolean).join(", ") || "—",
              area: updatedAddress.area,
              city: updatedAddress.city,
              postalCode: updatedAddress.pincode,
              accessInstructions: updatedAddress.instructions,
            } : {}),
            ...(payload.notes !== undefined ? { customerNotes: payload.notes } : {}),
          };
        }));
      }
    },
    addBooking: (input) => {
      const now = new Date();
      const timestamp = now.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
      const booking: Booking = {
        ...input,
        id: `BK-${now.getTime().toString().slice(-6)}`,
        events: [{ id: `event-${now.getTime()}`, date: timestamp, actor: "Aarav Mehta", title: "Booking created", detail: "Booking was added manually from the admin workspace." }],
      };
      setBookings((current) => [booking, ...current]);
      return booking;
    },
    updateBooking: (id, changes, actor, title, detail) => {
      setBookings((current) => current.map((booking) => {
        if (booking.id !== id) return booking;
        const newEvent = { id: `event-${Date.now()}`, date: new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }), actor, title, detail };
        return { ...booking, ...changes, events: [newEvent, ...booking.events] };
      }));
    },
  }), [bookings, isLoading, error, reloadBookings]);

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBookings() {
  const context = useContext(BookingContext);
  if (!context) throw new Error("useBookings must be used within BookingProvider");
  return context;
}

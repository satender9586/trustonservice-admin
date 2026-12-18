import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { initialBookings, type Booking } from "../../../services/bookingService";

type BookingContextValue = {
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, "id" | "events">) => Booking;
  updateBooking: (id: string, changes: Partial<Booking>, actor: string, title: string, detail: string) => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);
const STORAGE_KEY = "haven.admin.booking-desk.v1";

function readBookings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed as Booking[];
    }
  } catch {
    // Invalid browser data falls back to the sample booking queue.
  }
  return initialBookings;
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>(readBookings);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // The booking desk still works for the current session if storage is unavailable.
    }
  }, [bookings]);

  const value = useMemo<BookingContextValue>(() => ({
    bookings,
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
  }), [bookings]);

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBookings() {
  const context = useContext(BookingContext);
  if (!context) throw new Error("useBookings must be used within BookingProvider");
  return context;
}

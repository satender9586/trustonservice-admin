import apiClient from "../../../services/apiClient";
import type { Booking, BookingEvent, BookingStatus, CreateBookingPayload, PaymentStatus, UpdateBookingPayload } from "../types/booking";

type ApiRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function findBookingArray(payload: unknown): unknown[] | null {
  if (Array.isArray(payload)) return payload;
  if (!isRecord(payload)) return null;
  for (const key of ["bookings", "items", "results"]) {
    if (Array.isArray(payload[key])) return payload[key] as unknown[];
  }
  return findBookingArray(payload.data);
}

function readString(record: ApiRecord, ...keys: string[]): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" || typeof value === "number") return String(value);
  }
  return "";
}

function readNestedString(value: unknown, ...keys: string[]): string {
  return isRecord(value) ? readString(value, ...keys) : "";
}

function formatDateTime(value: unknown): string {
  if (typeof value !== "string" && typeof value !== "number") return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function normalizeStatus(value: string): BookingStatus {
  const status = value.trim().toLowerCase().replace(/[_-]+/g, " ");
  const statuses: Record<string, BookingStatus> = {
    requested: "Requested",
    pending: "Pending",
    confirmed: "Confirmed",
    assigned: "Assigned",
    "in progress": "In progress",
    completed: "Completed",
    reopened: "Reopened",
    cancelled: "Cancelled",
    canceled: "Cancelled",
    rescheduled: "Rescheduled",
  };
  return statuses[status] ?? "Requested";
}

function normalizePaymentStatus(value: string): PaymentStatus {
  const status = value.trim().toLowerCase().replace(/[_-]+/g, " ");
  const statuses: Record<string, PaymentStatus> = {
    unpaid: "Unpaid",
    pending: "Pending",
    "partially paid": "Partially paid",
    paid: "Paid",
    refunded: "Refunded",
  };
  return statuses[status] ?? "Unpaid";
}

function normalizeEvents(bookingId: string, value: unknown): BookingEvent[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry, index) => {
    if (!isRecord(entry)) return [];
    const rawStatus = readString(entry, "status");
    const changedBy = entry.changedBy ?? entry.changedby;
    const actor = readNestedString(changedBy, "firstname", "firstName", "name") || "System";
    return [{
      id: readString(entry, "_id", "id") || `${bookingId}-event-${index}`,
      date: formatDateTime(entry.changedAt ?? entry.date ?? entry.createdAt),
      actor,
      title: rawStatus ? `Booking ${normalizeStatus(rawStatus).toLowerCase()}` : "Booking updated",
      detail: readString(entry, "message", "notes") || "Booking details were updated.",
    }];
  });
}

function normalizeBooking(value: unknown): Booking | null {
  if (!isRecord(value)) return null;

  const id = readString(value, "_id", "id");
  if (!id) return null;

  const customer = value.customer;
  const service = value.service ?? value.services;
  const address = isRecord(value.address) ? value.address : null;
  const rawAddressLabel = readString(address ?? {}, "label").toLowerCase();
  const baseAmount = Number(value.baseAmount ?? value.subtotal ?? value.amount ?? 0) || 0;
  const total = Number(value.amount ?? value.total ?? baseAmount) || 0;
  const history = value.statusHistory ?? value.statushistory;

  return {
    id,
    reference: readString(value, "booking", "bookingNumber", "bookingCode"),
    customerId: readNestedString(customer, "_id", "id"),
    customerName: [readNestedString(customer, "firstName", "firstname"), readNestedString(customer, "lastname", "lastName")].filter(Boolean).join(" ") || "Unknown customer",
    customerEmail: readNestedString(customer, "email"),
    customerPhone: readNestedString(customer, "phone", "phoneNumber"),
    serviceId: readNestedString(service, "_id", "id"),
    serviceName: readNestedString(service, "servicename", "serviceName", "name") || readString(value, "servicename", "serviceName") || "Service not specified",
    category: readNestedString(value.category, "categoryname", "categoryName", "name") || "—",
    status: normalizeStatus(readString(value, "status")),
    priority: "Normal",
    requestedAt: formatDateTime(value.createdAt ?? value.requestedAt),
    scheduledAt: formatDateTime(value.scheduleAt ?? value.scheduledAt),
    scheduleAtValue: readString(value, "scheduleAt", "scheduledAt"),
    durationMinutes: Number(value.durationMinutes ?? 0) || 0,
    address: address
      ? [readString(address, "line"), readString(address, "line2")].filter(Boolean).join(", ") || "—"
      : readString(value, "address") || "—",
    addressDetails: address ? {
      label: rawAddressLabel === "office" || rawAddressLabel === "other" ? rawAddressLabel : "home",
      line: readString(address, "line"),
      line2: readString(address, "line2"),
      area: readString(address, "area"),
      city: readString(address, "city"),
      state: readString(address, "state"),
      pincode: readString(address, "pincode", "postalCode", "postal_code"),
      country: readString(address, "country"),
      landmark: readString(address, "landmark"),
      instructions: readString(address, "instructions"),
    } : undefined,
    area: address ? readString(address, "area") || "—" : readString(value, "area") || "—",
    city: address ? readString(address, "city") || "—" : readString(value, "city") || "—",
    postalCode: address ? readString(address, "pincode") : readString(value, "postalCode", "postal_code"),
    accessInstructions: address
      ? readString(address, "instructions") || readString(value, "accessInstructions", "access_instructions")
      : readString(value, "accessInstructions", "access_instructions"),
    customerNotes: readString(value, "notes", "customerNotes"),
    internalNotes: readString(value, "internalNotes", "internal_notes"),
    assignedEmployeeId: readNestedString(value.assignedTo ?? value.assignedto, "_id", "id"),
    subtotal: baseAmount,
    tax: Math.max(0, total - baseAmount),
    discount: Number(value.discount ?? 0) || 0,
    total,
    paymentStatus: normalizePaymentStatus(readString(value, "paymentStatus", "payment_status")),
    paymentMethod: readString(value, "paymentMethod", "payment_method") || "—",
    source: readString(value, "source") || "—",
    events: normalizeEvents(id, history),
  };
}

export async function getBookings(): Promise<Booking[]> {
  const { data } = await apiClient.get<unknown>("/bookings");
  const records = findBookingArray(data);
  if (!records) throw new Error("The bookings API returned an unexpected response format.");
  return records.map(normalizeBooking).filter((booking): booking is Booking => booking !== null);
}

export async function createBooking(payload: CreateBookingPayload): Promise<void> {
  await apiClient.post("/bookings", payload);
}

export async function patchBooking(bookingId: string, payload: UpdateBookingPayload): Promise<void> {
  await apiClient.patch(`/bookings/${encodeURIComponent(bookingId)}`, payload);
}

export async function confirmBooking(bookingId: string): Promise<void> {
  await apiClient.post(`/bookings/${encodeURIComponent(bookingId)}/confirm`);
}

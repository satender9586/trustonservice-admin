import apiClient from "../../../services/apiClient";
import type { CreateLeadPayload, Lead, LeadConversionPayload, LeadFollowUp, LeadStatus, LeadStatusHistory, UpdateLeadPayload } from "../types/lead";

type ApiRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function findLeadArray(payload: unknown): unknown[] | null {
  if (Array.isArray(payload)) return payload;
  if (!isRecord(payload)) return null;

  for (const key of ["leads", "items", "results"]) {
    if (Array.isArray(payload[key])) return payload[key] as unknown[];
  }

  return findLeadArray(payload.data);
}

function readString(record: ApiRecord, ...keys: string[]): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" || typeof value === "number") return String(value);
  }
  return "";
}

function readRelatedName(value: unknown, ...keys: string[]): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (!isRecord(value)) return "—";
  return readString(value, ...keys, "_id", "id") || "—";
}

function readRelatedId(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (!isRecord(value)) return "";
  return readString(value, "_id", "id", "bookingId", "customerId");
}

function formatDate(value: unknown): string {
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

function readStatus(value: string): LeadStatus {
  const normalized = value.trim().toLowerCase().replace(/[ _]+/g, "-");
  const statusMap: Record<string, LeadStatus> = {
    new: "New",
    contacted: "Contacted",
    qualified: "Qualified",
    confirmed: "Confirmed",
    lost: "Lost",
  };
  return statusMap[normalized] ?? "New";
}

function normalizeHistory(value: unknown): LeadStatusHistory[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    if (!isRecord(entry)) return [];
    const changedBy = readRelatedName(entry.changedby ?? entry.changedBy, "firstname", "firstName", "name");
    return [{
      status: readStatus(readString(entry, "status")),
      message: readString(entry, "message"),
      changedBy: changedBy === "—" ? "" : changedBy,
      date: formatDate(entry.date),
    }];
  });
}

function normalizeFollowUps(value: unknown): LeadFollowUp[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    if (!isRecord(entry)) return [];
    const assignedTo = readRelatedName(entry.assignedto ?? entry.assignedTo, "firstname", "firstName", "name");
    const status = readString(entry, "status");
    return [{
      date: formatDate(entry.date ?? entry.followUpDate ?? entry.scheduledAt),
      message: readString(entry, "message", "notes", "description"),
      status: status ? readStatus(status) : undefined,
      assignedTo: assignedTo === "—" ? "" : assignedTo,
    }];
  });
}

function normalizeLead(value: unknown): Lead | null {
  if (!isRecord(value)) return null;

  const id = readString(value, "id", "_id", "leadId");
  const name = readString(value, "name", "fullName", "customerName") ||
    [readString(value, "firstname", "firstName"), readString(value, "lastname", "lastName")].filter(Boolean).join(" ");
  if (!id || !name) return null;

  const serviceName = readRelatedName(value.services ?? value.service, "servicename", "serviceName", "name");
  const statusHistory = normalizeHistory(value.statushistory ?? value.statusHistory);
  const followUps = normalizeFollowUps(value.followUps ?? value.followups);

  return {
    id,
    name,
    email: readString(value, "email"),
    phone: readString(value, "phone", "phoneNumber"),
    categoryName: readRelatedName(value.category, "categoryname", "categoryName", "name"),
    categoryId: readRelatedId(value.category),
    serviceId: readRelatedId(value.services ?? value.service),
    serviceInterest: serviceName === "—"
      ? readString(value, "serviceInterest", "serviceName", "interestedService") || "—"
      : serviceName,
    booking: readRelatedName(value.booking, "bookingNumber", "bookingId", "name"),
    bookingId: readRelatedId(value.booking),
    statusHistory,
    followUps,
    lostReason: readString(value, "lostReason", "lost_reason"),
    updatedAt: formatDate(value.updatedAt ?? value.updated_at),
    source: readString(value, "source", "leadSource") || "—",
    status: readStatus(readString(value, "status")),
    createdAt: formatDate(value.createdAt ?? value.created_at),
    notes: readString(value, "notes", "description"),
  };
}

export async function getLeads(): Promise<Lead[]> {
  const { data } = await apiClient.get<unknown>("/leads");
  const records = findLeadArray(data);

  if (!records) {
    throw new Error("The leads API returned an unexpected response format.");
  }

  return records.map(normalizeLead).filter((lead): lead is Lead => lead !== null);
}

export async function patchLeadStatus(leadId: string, status: LeadStatus, note: string): Promise<void> {
  await apiClient.patch(`/leads/${encodeURIComponent(leadId)}/status`, {
    status: status.toLowerCase(),
    note: note.trim(),
  });
}

export async function postLead(payload: CreateLeadPayload): Promise<void> {
  await apiClient.post("/leads/create-lead", payload);
}

export async function patchLead(leadId: string, payload: UpdateLeadPayload): Promise<void> {
  await apiClient.patch(`/leads/${encodeURIComponent(leadId)}`, payload);
}

export async function deleteLead(leadId: string): Promise<void> {
  await apiClient.delete(`/leads/${encodeURIComponent(leadId)}`);
}

export async function convertLeadToBooking(leadId: string, payload: LeadConversionPayload): Promise<void> {
  await apiClient.post(`/bookings/from-lead/${encodeURIComponent(leadId)}`, payload);
}

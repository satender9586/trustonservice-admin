import apiClient from "../../../services/apiClient";
import type { Lead, LeadStatus, LeadStatusHistory } from "../../../services/leadService";

type ApiLead = Record<string, unknown>;

function isRecord(value: unknown): value is Record<string, unknown> {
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

function readString(record: ApiLead, ...keys: string[]): string {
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
  const statuses: Record<string, LeadStatus> = {
    new: "New",
    contacted: "Contacted",
    confirmed: "Confirmed",
    qualified: "Qualified",
    "follow-up": "Follow-up",
    converted: "Converted",
    lost: "Lost",
    cancelled: "Cancelled",
  };
  return statuses[normalized] ?? "New";
}

function normalizeLead(value: unknown): Lead | null {
  if (!isRecord(value)) return null;

  const id = readString(value, "id", "_id", "leadId");
  const name = readString(value, "name", "fullName", "customerName") ||
    [readString(value, "firstname", "firstName"), readString(value, "lastname", "lastName")].filter(Boolean).join(" ");
  if (!id || !name) return null;

  const categoryName = readRelatedName(value.category, "categoryname", "categoryName", "name");
  const serviceName = readRelatedName(value.services, "servicename", "serviceName", "name") ||
    readString(value, "serviceInterest", "serviceName", "interestedService", "service") || "—";
  const rawStatusHistory = Array.isArray(value.statushistory) ? value.statushistory : [];
  const statusHistory: LeadStatusHistory[] = rawStatusHistory.flatMap((entry) => {
    if (!isRecord(entry)) return [];
    const changedBy = readRelatedName(entry.changedby, "firstname", "firstName", "name");
    return [{
      status: readStatus(readString(entry, "status")),
      message: readString(entry, "message"),
      changedBy: changedBy === "—" ? "" : changedBy,
      date: formatDate(entry.date),
    }];
  });

  return {
    id,
    name,
    email: readString(value, "email"),
    phone: readString(value, "phone", "phoneNumber"),
    serviceInterest: serviceName,
    categoryName,
    booking: readRelatedName(value.booking, "bookingNumber", "bookingId", "name"),
    customer: readRelatedName(value.customer, "firstname", "firstName", "name", "customerName"),
    statusHistory,
    source: readString(value, "source", "leadSource") || "—",
    status: readStatus(readString(value, "status")),
    createdAt: formatDate(value.createdAt ?? value.created_at),
    notes: readString(value, "notes", "description") || statusHistory.at(-1)?.message || "",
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

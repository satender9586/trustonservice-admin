import apiClient from "../../../services/apiClient";
import type { ApiCustomer, CreateCustomerPayload } from "../types/customer";

type ApiRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(record: ApiRecord, key: string): string {
  const value = record[key];
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

function readNumber(record: ApiRecord, key: string): number {
  const value = record[key];
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function findItems(payload: unknown): unknown[] | null {
  if (Array.isArray(payload)) return payload;
  if (!isRecord(payload)) return null;
  if (Array.isArray(payload.items)) return payload.items;
  return findItems(payload.data);
}

function findPagination(payload: unknown): { pages: number; limit: number } | null {
  if (!isRecord(payload)) return null;
  if (isRecord(payload.pagination)) {
    const { pages, limit } = payload.pagination;
    return {
      pages: typeof pages === "number" ? pages : 1,
      limit: typeof limit === "number" ? limit : 20,
    };
  }
  return findPagination(payload.data);
}

function mapCustomer(value: unknown): ApiCustomer | null {
  if (!isRecord(value)) return null;
  const id = readText(value, "_id") || readText(value, "id");
  if (!id) return null;
  const metrics: ApiRecord = isRecord(value.metrics) ? value.metrics : {};
  const averageRating = typeof metrics.averageRating === "number" ? metrics.averageRating : null;

  return {
    id,
    firstName: readText(value, "firstName") || readText(value, "firstname"),
    lastname: readText(value, "lastname") || readText(value, "lastName"),
    email: readText(value, "email"),
    phone: readText(value, "phone"),
    customerNumber: readText(value, "customerNumber"),
    isActive: value.isActive !== false,
    source: readText(value, "source"),
    createdAt: readText(value, "createdAt"),
    address: value.address ?? value.addresses ?? value.defaultAddress,
    metrics: {
      bookings: readNumber(metrics, "bookings"),
      totalSpent: readNumber(metrics, "totalSpent"),
      outstanding: readNumber(metrics, "outstanding"),
      averageRating,
    },
  };
}

export async function getCustomers(): Promise<ApiCustomer[]> {
  const { data } = await apiClient.get<unknown>("/customers");
  const items = findItems(data);
  if (!items) throw new Error("The customers API returned an unexpected response format.");

  const pagination = findPagination(data);
  const allItems = [...items];
  if (pagination && pagination.pages > 1) {
    const pageResults = await Promise.all(Array.from({ length: pagination.pages - 1 }, (_, index) =>
      apiClient.get<unknown>("/customers", { params: { page: index + 2, limit: pagination.limit } }),
    ));
    for (const result of pageResults) {
      const pageItems = findItems(result.data);
      if (pageItems) allItems.push(...pageItems);
    }
  }

  return allItems.map(mapCustomer).filter((customer): customer is ApiCustomer => customer !== null);
}

export async function createCustomer(payload: CreateCustomerPayload): Promise<void> {
  await apiClient.post("/customers", payload);
}

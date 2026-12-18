import apiClient from "../../../services/apiClient";
import type { ServiceOption } from "../types/serviceOption";

type ApiRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(record: ApiRecord, ...keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" || typeof value === "number") return String(value);
  }
  return "";
}

function findItems(payload: unknown): unknown[] | null {
  if (Array.isArray(payload)) return payload;
  if (!isRecord(payload)) return null;
  if (Array.isArray(payload.items)) return payload.items;
  return findItems(payload.data);
}

function mapService(value: unknown): ServiceOption | null {
  if (!isRecord(value) || value.isActive === false || value.isDeleted === true) return null;
  const id = readText(value, "_id", "id");
  const name = readText(value, "servicename", "serviceName", "name");
  const category = value.category;
  if (!id || !name || !isRecord(category)) return null;

  return {
    id,
    name,
    categoryId: readText(category, "_id", "id"),
    categoryName: readText(category, "categoryname", "categoryName", "name"),
  };
}

export async function getActiveServices(): Promise<ServiceOption[]> {
  const { data } = await apiClient.get<unknown>("/services");
  const items = findItems(data);
  if (!items) throw new Error("The services API returned an unexpected response format.");
  return items.map(mapService).filter((service): service is ServiceOption => Boolean(service?.categoryId));
}

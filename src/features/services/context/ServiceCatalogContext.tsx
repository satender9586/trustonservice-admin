import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createServiceId, defaultServiceCategories, initialServices, type ServiceRecord } from "../../../services/serviceCatalog";

type ServiceCatalogValue = {
  services: ServiceRecord[];
  categories: string[];
  addService: (service: Omit<ServiceRecord, "id" | "bookings">) => ServiceRecord;
  updateService: (id: string, changes: Partial<Omit<ServiceRecord, "id" | "bookings">>) => void;
  addCategory: (category: string) => void;
};

const STORAGE_KEY = "haven.admin.service-catalog.v1";
const CatalogContext = createContext<ServiceCatalogValue | null>(null);

function readCatalog() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length === 2 && Array.isArray(parsed[0]) && Array.isArray(parsed[1])) {
        return { services: parsed[0] as ServiceRecord[], categories: parsed[1] as string[] };
      }
    }
  } catch {
    // Ignore malformed local data and fall back to the starter catalog.
  }
  return { services: initialServices, categories: defaultServiceCategories };
}

export function ServiceCatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState(readCatalog);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([catalog.services, catalog.categories]));
    } catch {
      // The catalog remains usable for this session if browser storage is unavailable.
    }
  }, [catalog]);

  const value = useMemo<ServiceCatalogValue>(() => ({
    ...catalog,
    addService: (newService) => {
      const service = { ...newService, id: createServiceId(newService.name), bookings: 0 };
      setCatalog((current) => ({ ...current, services: [service, ...current.services] }));
      return service;
    },
    updateService: (id, changes) => setCatalog((current) => ({ ...current, services: current.services.map((service) => service.id === id ? { ...service, ...changes } : service) })),
    addCategory: (newCategory) => {
      const name = newCategory.trim();
      if (!name) return;
      setCatalog((current) => current.categories.some((category) => category.toLowerCase() === name.toLowerCase()) ? current : { ...current, categories: [...current.categories, name].sort((a, b) => a.localeCompare(b)) });
    },
  }), [catalog]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useServiceCatalog() {
  const context = useContext(CatalogContext);
  if (!context) throw new Error("useServiceCatalog must be used within ServiceCatalogProvider");
  return context;
}

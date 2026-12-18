import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getLeads } from "../api/leadApi";
import type { Lead, LeadStatus, NewLead } from "../../../services/leadService";

type LeadContextValue = {
  leads: Lead[];
  isLoading: boolean;
  error: string | null;
  reloadLeads: () => Promise<void>;
  addLead: (input: NewLead) => Lead;
  updateLeadStatus: (leadId: string, status: LeadStatus) => void;
};

const LeadContext = createContext<LeadContextValue | null>(null);

export function LeadProvider({ children }: { children: ReactNode }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reloadLeads = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setLeads(await getLeads());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load leads.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadLeads();
  }, [reloadLeads]);

  const value = useMemo<LeadContextValue>(() => ({
    leads,
    isLoading,
    error,
    reloadLeads,
    addLead: (input) => {
      const lead: Lead = {
        ...input,
        id: `LD-${Date.now().toString().slice(-6)}`,
        createdAt: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      };
      setLeads((current) => [lead, ...current]);
      return lead;
    },
    updateLeadStatus: (leadId, status) => {
      setLeads((current) => current.map((lead) => lead.id === leadId ? { ...lead, status } : lead));
    },
  }), [leads, isLoading, error, reloadLeads]);

  return <LeadContext.Provider value={value}>{children}</LeadContext.Provider>;
}

export function useLeads() {
  const context = useContext(LeadContext);
  if (!context) throw new Error("useLeads must be used within LeadProvider");
  return context;
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { convertLeadToBooking as convertLeadRequest, deleteLead as deleteLeadRequest, getLeads, patchLead, patchLeadStatus, postLead } from "../api/leadApi";
import type { CreateLeadPayload, Lead, LeadConversionPayload, LeadStatus, UpdateLeadPayload } from "../types/lead";

type LeadContextValue = {
  leads: Lead[];
  isLoading: boolean;
  error: string | null;
  reloadLeads: () => Promise<void>;
  createLead: (payload: CreateLeadPayload) => Promise<void>;
  convertLeadToBooking: (leadId: string, payload: LeadConversionPayload) => Promise<void>;
  editLead: (leadId: string, payload: UpdateLeadPayload) => Promise<void>;
  updateLeadStatus: (leadId: string, status: LeadStatus, note: string) => Promise<void>;
  deleteLead: (leadId: string) => Promise<void>;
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
    createLead: async (payload) => {
      await postLead(payload);
      await reloadLeads();
    },
    convertLeadToBooking: async (leadId, payload) => {
      await convertLeadRequest(leadId, payload);
      await reloadLeads();
    },
    editLead: async (leadId, payload) => {
      await patchLead(leadId, payload);
      await reloadLeads();
    },
    updateLeadStatus: async (leadId, status, note) => {
      await patchLeadStatus(leadId, status, note);
      try {
        setLeads(await getLeads());
      } catch {
        // Keep the successful status change visible if the follow-up refresh fails.
        setLeads((current) => current.map((lead) => lead.id === leadId ? { ...lead, status } : lead));
      }
    },
    deleteLead: async (leadId) => {
      await deleteLeadRequest(leadId);
      try {
        setLeads(await getLeads());
      } catch {
        // The delete succeeded; remove the record locally if refreshing fails.
        setLeads((current) => current.filter((lead) => lead.id !== leadId));
      }
    },
  }), [leads, isLoading, error, reloadLeads]);

  return <LeadContext.Provider value={value}>{children}</LeadContext.Provider>;
}

export function useLeads() {
  const context = useContext(LeadContext);
  if (!context) throw new Error("useLeads must be used within LeadProvider");
  return context;
}

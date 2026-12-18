export type LeadStatus = "New" | "Contacted" | "Confirmed" | "Qualified" | "Follow-up" | "Converted" | "Lost" | "Cancelled";

export type LeadStatusHistory = {
  status: LeadStatus;
  message: string;
  changedBy: string;
  date: string;
};

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  serviceInterest: string;
  categoryName?: string;
  booking?: string;
  customer?: string;
  statusHistory?: LeadStatusHistory[];
  source: string;
  status: LeadStatus;
  createdAt: string;
  notes: string;
};

export type NewLead = Omit<Lead, "id" | "createdAt">;

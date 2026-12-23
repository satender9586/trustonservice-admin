export const LEAD_STATUSES = ["New", "Contacted", "Qualified", "Confirmed", "Lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export type LeadStatusHistory = {
  status: LeadStatus;
  message: string;
  changedBy: string;
  date: string;
};

export type LeadFollowUp = {
  date: string;
  message: string;
  status?: LeadStatus;
  assignedTo?: string;
};

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  serviceInterest: string;
  categoryName?: string;
  categoryId?: string;
  serviceId?: string;
  booking?: string;
  bookingId?: string;
  statusHistory?: LeadStatusHistory[];
  followUps?: LeadFollowUp[];
  lostReason?: string;
  updatedAt?: string;
  source: string;
  status: LeadStatus;
  createdAt: string;
  notes: string;
};

export type CreateLeadPayload = {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  category: string;
  services: string;
  description: string;
};

export type LeadConversionPayload = {
  notes: string;
};

export type UpdateLeadPayload = Pick<CreateLeadPayload, "firstname" | "lastname" | "email" | "phone" | "category" | "services" | "description">;

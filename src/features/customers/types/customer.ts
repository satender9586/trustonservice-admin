export type ApiCustomer = {
  id: string;
  firstName: string;
  lastname: string;
  email: string;
  phone: string;
  customerNumber: string;
  isActive: boolean;
  source: string;
  createdAt: string;
  address: unknown;
  metrics: {
    bookings: number;
    totalSpent: number;
    outstanding: number;
    averageRating: number | null;
  };
};

export type CreateCustomerPayload = {
  firstName: string;
  lastname: string;
  phone: string;
  email: string;
  source: string;
  tags: string[];
  notes: string;
};

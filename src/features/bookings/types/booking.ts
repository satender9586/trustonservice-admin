export type BookingStatus = "Requested" | "Pending" | "Confirmed" | "Assigned" | "In progress" | "Completed" | "Reopened" | "Cancelled" | "Rescheduled";
export type PaymentStatus = "Unpaid" | "Pending" | "Partially paid" | "Paid" | "Refunded";
export type BookingPriority = "Normal" | "High" | "Urgent";

export type BookingEvent = { id: string; date: string; actor: string; title: string; detail: string };

export type BookingAddress = {
  label: "home" | "office" | "other";
  line: string;
  line2: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  landmark: string;
  instructions: string;
};

export type UpdateBookingPayload = {
  scheduleAt?: string;
  address?: BookingAddress;
  notes?: string;
};

export type CreateBookingPayload = {
  customer: { firstName: string; lastname: string; email: string; phone: string };
  category: string;
  service: string;
  scheduleAt: string;
  address: BookingAddress;
  amount: number;
  notes: string;
};

export type Booking = {
  id: string;
  reference?: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  category: string;
  status: BookingStatus;
  priority: BookingPriority;
  requestedAt: string;
  scheduledAt: string;
  scheduleAtValue?: string;
  durationMinutes: number;
  address: string;
  addressDetails?: Partial<BookingAddress>;
  area: string;
  city: string;
  postalCode?: string;
  accessInstructions: string;
  customerNotes: string;
  internalNotes: string;
  completionNotes?: string;
  completionMaterials?: string;
  completionCustomerConfirmed?: boolean;
  completedAt?: string;
  reopenReason?: string;
  reopenedAt?: string;
  assignedEmployeeId: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  source: string;
  events: BookingEvent[];
};

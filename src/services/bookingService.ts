export type BookingStatus = "Requested" | "Confirmed" | "Assigned" | "In progress" | "Completed" | "Reopened" | "Cancelled" | "Rescheduled";
export type PaymentStatus = "Unpaid" | "Pending" | "Partially paid" | "Paid" | "Refunded";
export type BookingPriority = "Normal" | "High" | "Urgent";

export type BookingEvent = { id: string; date: string; actor: string; title: string; detail: string };
export type Booking = {
  id: string;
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
  durationMinutes: number;
  address: string;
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

const event = (id: string, date: string, actor: string, title: string, detail: string): BookingEvent => ({ id, date, actor, title, detail });

export const initialBookings: Booking[] = [
  {
    id: "BK-2048", customerId: "CUS-10482", customerName: "Olivia Rhye", customerEmail: "olivia.rhye@email.com", customerPhone: "+91 98765 43210", serviceId: "deep-home-clean", serviceName: "Deep home cleaning", category: "Cleaning", status: "Confirmed", priority: "Normal", requestedAt: "30 Nov 2026, 8:42 AM", scheduledAt: "01 Dec 2026, 10:30 AM", durationMinutes: 240, address: "Flat 4B, Greenview Residency", area: "Indiranagar", city: "Bengaluru", accessInstructions: "Please call when you reach the security desk. Visitor parking is on level B1.", customerNotes: "Focus on the kitchen and bathroom tile grout. Please use fragrance-free products.", internalNotes: "VIP customer. Confirm team arrival by phone.", assignedEmployeeId: "", subtotal: 2499, tax: 450, discount: 0, total: 2949, paymentStatus: "Paid", paymentMethod: "UPI ·•• 4821", source: "Customer app", events: [event("e2", "30 Nov 2026, 9:05 AM", "Aarav Mehta", "Booking confirmed", "Appointment confirmed with the customer. Awaiting employee assignment."), event("e3", "30 Nov 2026, 8:42 AM", "Customer", "Booking requested", "Customer requested a deep home cleaning.")],
  },
  {
    id: "BK-2047", customerId: "CUS-10479", customerName: "Phoenix Baker", customerEmail: "phoenix.baker@email.com", customerPhone: "+91 98450 12567", serviceId: "split-ac-service", serviceName: "Split AC cleaning & service", category: "Air Conditioning", status: "In progress", priority: "High", requestedAt: "29 Nov 2026, 3:14 PM", scheduledAt: "01 Dec 2026, 9:00 AM", durationMinutes: 75, address: "#18, Lakeview Apartments", area: "Whitefield", city: "Bengaluru", accessInstructions: "Call on arrival; parking bay 12 is reserved for service staff.", customerNotes: "Service two split AC units. One unit has low cooling.", internalNotes: "Check outdoor unit access before starting. Customer approved standard maintenance only.", assignedEmployeeId: "EMP-003", subtotal: 1598, tax: 288, discount: 100, total: 1786, paymentStatus: "Pending", paymentMethod: "Pay after service", source: "Website", events: [event("e4", "01 Dec 2026, 9:07 AM", "Rohan Das", "Work started", "Technician checked in at the customer address."), event("e5", "30 Nov 2026, 11:20 AM", "Aarav Mehta", "Technician assigned", "Rohan Das was assigned to this booking."), event("e6", "29 Nov 2026, 3:14 PM", "Customer", "Booking requested", "Customer requested servicing for two split AC units.")],
  },
  {
    id: "BK-2046", customerId: "CUS-10451", customerName: "Lana Steiner", customerEmail: "lana.steiner@email.com", customerPhone: "+91 99001 76342", serviceId: "bathroom-plumbing", serviceName: "Bathroom plumbing repair", category: "Plumbing", status: "Requested", priority: "Normal", requestedAt: "01 Dec 2026, 7:55 AM", scheduledAt: "02 Dec 2026, 9:30 AM", durationMinutes: 60, address: "12 Palm Grove, 2nd Cross", area: "Koramangala", city: "Bengaluru", accessInstructions: "Customer will be home. Please call 10 minutes before arrival.", customerNotes: "Shower mixer is leaking and needs inspection.", internalNotes: "Confirm the customer’s preferred time before assigning.", assignedEmployeeId: "", subtotal: 399, tax: 72, discount: 0, total: 471, paymentStatus: "Unpaid", paymentMethod: "Not selected", source: "Phone", events: [event("e7", "01 Dec 2026, 7:55 AM", "Aarav Mehta", "Booking requested", "New plumbing appointment request received.")],
  },
  {
    id: "BK-2045", customerId: "CUS-10398", customerName: "Demi Wilkinson", customerEmail: "demi.wilkinson@email.com", customerPhone: "+91 97422 18009", serviceId: "", serviceName: "Pest control treatment", category: "Pest Control", status: "Assigned", priority: "High", requestedAt: "30 Nov 2026, 1:10 PM", scheduledAt: "03 Dec 2026, 11:00 AM", durationMinutes: 120, address: "A-702, Cedar Heights", area: "HSR Layout", city: "Bengaluru", accessInstructions: "Apartment gate access is arranged with the customer.", customerNotes: "Two-bedroom apartment. Please share preparation instructions before the visit.", internalNotes: "First pest control booking for this customer. Send the pre-service checklist.", assignedEmployeeId: "EMP-004", subtotal: 1550, tax: 279, discount: 0, total: 1829, paymentStatus: "Pending", paymentMethod: "Pay after service", source: "Customer app", events: [event("e8", "30 Nov 2026, 2:25 PM", "Aarav Mehta", "Technician assigned", "Dev Kumar was assigned to this booking."), event("e9", "30 Nov 2026, 1:10 PM", "Customer", "Booking requested", "Customer selected an appointment time.")],
  },
  {
    id: "BK-2044", customerId: "CUS-10482", customerName: "Olivia Rhye", customerEmail: "olivia.rhye@email.com", customerPhone: "+91 98765 43210", serviceId: "deep-home-clean", serviceName: "Bathroom deep cleaning", category: "Cleaning", status: "Completed", priority: "Normal", requestedAt: "20 Nov 2026, 4:05 PM", scheduledAt: "22 Nov 2026, 10:00 AM", durationMinutes: 180, address: "Flat 4B, Greenview Residency", area: "Indiranagar", city: "Bengaluru", accessInstructions: "Call before entering the building.", customerNotes: "Please focus on tile grout.", internalNotes: "Quality check completed.", assignedEmployeeId: "EMP-002", subtotal: 1899, tax: 342, discount: 0, total: 2241, paymentStatus: "Paid", paymentMethod: "Card ·•• 1109", source: "Recurring plan", events: [event("e10", "22 Nov 2026, 1:20 PM", "Priya Shah", "Service completed", "Checklist completed and customer handover recorded."), event("e11", "21 Nov 2026, 9:00 AM", "Aarav Mehta", "Booking confirmed", "Appointment confirmed with customer.")],
  },
  {
    id: "BK-2043", customerId: "CUS-10479", customerName: "Phoenix Baker", customerEmail: "phoenix.baker@email.com", customerPhone: "+91 98450 12567", serviceId: "washing-machine-repair", serviceName: "Washing machine repair", category: "Appliance Repair", status: "Rescheduled", priority: "Normal", requestedAt: "28 Nov 2026, 11:45 AM", scheduledAt: "04 Dec 2026, 2:00 PM", durationMinutes: 60, address: "#18, Lakeview Apartments", area: "Whitefield", city: "Bengaluru", accessInstructions: "Parking bay 12 available.", customerNotes: "Machine is not draining after a wash cycle.", internalNotes: "Original appointment moved at customer request.", assignedEmployeeId: "EMP-005", subtotal: 499, tax: 90, discount: 0, total: 589, paymentStatus: "Unpaid", paymentMethod: "Pay after service", source: "Customer app", events: [event("e12", "30 Nov 2026, 5:40 PM", "Phoenix Baker", "Booking rescheduled", "Customer moved the appointment to 04 Dec.")],
  },
  {
    id: "BK-2042", customerId: "CUS-10364", customerName: "Candice Wu", customerEmail: "candice.wu@email.com", customerPhone: "+91 98451 26734", serviceId: "home-electrical-check", serviceName: "Home electrical safety check", category: "Electrical", status: "Cancelled", priority: "Normal", requestedAt: "26 Nov 2026, 8:28 AM", scheduledAt: "27 Nov 2026, 3:00 PM", durationMinutes: 90, address: "34 Oakwood Enclave", area: "Jayanagar", city: "Bengaluru", accessInstructions: "—", customerNotes: "Inspect sockets in the living room and kitchen.", internalNotes: "Customer cancelled due to a schedule conflict. No fee applied.", assignedEmployeeId: "", subtotal: 999, tax: 180, discount: 0, total: 1179, paymentStatus: "Refunded", paymentMethod: "UPI ·•• 6734", source: "Phone", events: [event("e13", "26 Nov 2026, 11:08 AM", "Aarav Mehta", "Booking cancelled", "Cancelled at the customer’s request; refund initiated.")],
  },
];

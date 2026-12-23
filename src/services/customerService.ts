export type CustomerBooking = {
  id: string;
  service: string;
  scheduledAt: string;
  address: string;
  team: string;
  amount: number;
  status: string;
};

export type CustomerServiceVisit = {
  id: string;
  service: string;
  completedAt: string;
  team: string;
  amount: number;
  rating: number;
  notes: string;
};

export type CustomerSavedAddress = {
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
  isDefault: boolean;
};

export type Customer = {
  id: string;
  name: string;
  firstName?: string;
  lastname?: string;
  customerNumber?: string;
  email: string;
  phone: string;
  alternatePhone: string;
  joinedAt: string;
  status: "Active" | "New" | "Inactive";
  segment: "VIP" | "Regular" | "New customer";
  source: string;
  preferredContact: string;
  address: string;
  city: string;
  area: string;
  postalCode: string;
  savedAddresses?: CustomerSavedAddress[];
  lifetimeValue: number;
  completedBookings: number;
  bookingCount?: number;
  cancelledBookings: number;
  averageRating: number;
  outstandingBalance: number;
  internalNote: string;
  upcomingBookings: CustomerBooking[];
  serviceHistory: CustomerServiceVisit[];
};

export const customers: Customer[] = [
  {
    id: "CUS-10482", name: "Olivia Rhye", email: "olivia.rhye@email.com", phone: "+91 98765 43210", alternatePhone: "+91 98765 43211", joinedAt: "12 Mar 2024", status: "Active", segment: "VIP", source: "Customer referral", preferredContact: "WhatsApp", address: "Flat 4B, Greenview Residency", city: "Bengaluru", area: "Indiranagar", postalCode: "560038", lifetimeValue: 42850, completedBookings: 12, cancelledBookings: 1, averageRating: 4.9, outstandingBalance: 0, internalNote: "Prefers morning appointments. Please call before the team arrives. Building access requires a security desk check-in.",
    upcomingBookings: [
      { id: "BK-2048", service: "Deep home cleaning", scheduledAt: "Today, 10:30 AM", address: "Greenview Residency, Indiranagar", team: "Team Willow · Priya S.", amount: 2499, status: "Confirmed" },
      { id: "BK-2093", service: "AC maintenance", scheduledAt: "18 Dec 2026, 2:00 PM", address: "Greenview Residency, Indiranagar", team: "Team Cedar · Rohan D.", amount: 1299, status: "Pending" },
    ],
    serviceHistory: [
      { id: "JB-1041", service: "Bathroom deep cleaning", completedAt: "22 Nov 2026", team: "Team Willow · Priya S.", amount: 1899, rating: 5, notes: "Completed on time. Customer requested extra attention to tile grout." },
      { id: "JB-0988", service: "AC maintenance", completedAt: "04 Oct 2026", team: "Team Cedar · Rohan D.", amount: 1299, rating: 5, notes: "Two split AC units serviced. Filters replaced." },
      { id: "JB-0912", service: "Kitchen plumbing repair", completedAt: "19 Aug 2026", team: "Team Maple · Dev K.", amount: 950, rating: 4, notes: "Replaced kitchen sink trap and checked water pressure." },
      { id: "JB-0806", service: "Full home cleaning", completedAt: "12 Jun 2026", team: "Team Willow · Priya S.", amount: 3499, rating: 5, notes: "Recurring service. Customer was very satisfied." },
    ],
  },
  {
    id: "CUS-10479", name: "Phoenix Baker", email: "phoenix.baker@email.com", phone: "+91 98450 12567", alternatePhone: "—", joinedAt: "08 Jun 2024", status: "Active", segment: "Regular", source: "Website", preferredContact: "Phone call", address: "#18, Lakeview Apartments", city: "Bengaluru", area: "Whitefield", postalCode: "560066", lifetimeValue: 18760, completedBookings: 8, cancelledBookings: 0, averageRating: 4.7, outstandingBalance: 1299, internalNote: "Apartment parking is available in visitor bay 12. Customer prefers SMS for appointment updates.",
    upcomingBookings: [{ id: "BK-2047", service: "AC repair & service", scheduledAt: "Today, 1:00 PM", address: "Lakeview Apartments, Whitefield", team: "Team Cedar · Rohan D.", amount: 1299, status: "Confirmed" }],
    serviceHistory: [
      { id: "JB-1030", service: "Washing machine repair", completedAt: "18 Nov 2026", team: "Team Cedar · Rohan D.", amount: 899, rating: 5, notes: "Drain pump cleaned and tested. Appliance working normally." },
      { id: "JB-0933", service: "AC maintenance", completedAt: "28 Sep 2026", team: "Team Cedar · Rohan D.", amount: 1299, rating: 4, notes: "Routine service for two units." },
      { id: "JB-0761", service: "Home cleaning", completedAt: "02 May 2026", team: "Team Willow · Meera P.", amount: 2799, rating: 5, notes: "One-time full home clean." },
    ],
  },
  {
    id: "CUS-10451", name: "Lana Steiner", email: "lana.steiner@email.com", phone: "+91 99001 76342", alternatePhone: "+91 99001 76343", joinedAt: "21 Aug 2024", status: "Active", segment: "Regular", source: "Google search", preferredContact: "Email", address: "12 Palm Grove, 2nd Cross", city: "Bengaluru", area: "Koramangala", postalCode: "560034", lifetimeValue: 12640, completedBookings: 5, cancelledBookings: 1, averageRating: 4.8, outstandingBalance: 0, internalNote: "Has a pet dog. Please have the service team call on arrival.",
    upcomingBookings: [{ id: "BK-2046", service: "Bathroom plumbing", scheduledAt: "Tomorrow, 9:30 AM", address: "12 Palm Grove, Koramangala", team: "Team Maple · Dev K.", amount: 899, status: "Pending" }],
    serviceHistory: [
      { id: "JB-1024", service: "Kitchen deep cleaning", completedAt: "14 Nov 2026", team: "Team Willow · Meera P.", amount: 2199, rating: 5, notes: "Customer requested fragrance-free products." },
      { id: "JB-0874", service: "Bathroom plumbing", completedAt: "12 Jul 2026", team: "Team Maple · Dev K.", amount: 1299, rating: 5, notes: "Replaced shower mixer cartridge." },
    ],
  },
  {
    id: "CUS-10398", name: "Demi Wilkinson", email: "demi.wilkinson@email.com", phone: "+91 97422 18009", alternatePhone: "—", joinedAt: "06 Oct 2026", status: "New", segment: "New customer", source: "Instagram", preferredContact: "WhatsApp", address: "A-702, Cedar Heights", city: "Bengaluru", area: "HSR Layout", postalCode: "560102", lifetimeValue: 3450, completedBookings: 2, cancelledBookings: 0, averageRating: 4.5, outstandingBalance: 0, internalNote: "New customer. Follow up after first recurring service to confirm satisfaction.",
    upcomingBookings: [{ id: "BK-2045", service: "Pest control", scheduledAt: "20 Dec 2026, 11:00 AM", address: "Cedar Heights, HSR Layout", team: "Team Maple · Dev K.", amount: 1550, status: "Confirmed" }],
    serviceHistory: [{ id: "JB-1018", service: "Move-in home cleaning", completedAt: "02 Nov 2026", team: "Team Willow · Meera P.", amount: 3450, rating: 4, notes: "Move-in clean. Follow-up requested for pest control." }],
  },
  {
    id: "CUS-10364", name: "Candice Wu", email: "candice.wu@email.com", phone: "+91 98451 26734", alternatePhone: "—", joinedAt: "17 Jan 2025", status: "Inactive", segment: "Regular", source: "Partner referral", preferredContact: "Phone call", address: "34 Oakwood Enclave", city: "Bengaluru", area: "Jayanagar", postalCode: "560041", lifetimeValue: 26300, completedBookings: 9, cancelledBookings: 2, averageRating: 4.6, outstandingBalance: 0, internalNote: "No contact preference recorded. Ask before scheduling a recurring service.",
    upcomingBookings: [],
    serviceHistory: [{ id: "JB-0977", service: "Electrical inspection", completedAt: "26 Oct 2026", team: "Team Cedar · Aman R.", amount: 999, rating: 5, notes: "Safety check completed for the full home." }, { id: "JB-0811", service: "AC repair", completedAt: "20 Jun 2026", team: "Team Cedar · Rohan D.", amount: 1899, rating: 4, notes: "Repaired indoor unit drain line." }],
  },
];

export function getCustomerById(id: string | undefined) {
  return customers.find((customer) => customer.id === id);
}


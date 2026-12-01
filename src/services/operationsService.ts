export type JobStatus = "Scheduled" | "In progress" | "Blocked" | "Completed" | "Cancelled";
export type JobEvent = { id: string; at: string; actor: string; label: string; note: string };
export type Job = {
  id: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  serviceName: string;
  category: string;
  scheduledAt: string;
  address: string;
  employeeId: string;
  status: JobStatus;
  priority: "Normal" | "High" | "Urgent";
  workNotes: string;
  createdAt: string;
  events: JobEvent[];
};

export type ComplaintStatus = "Open" | "In Progress" | "Escalated" | "Resolved" | "Closed";
export type ComplaintEvent = { id: string; at: string; actor: string; label: string; note: string };
export type Complaint = {
  id: string;
  bookingId: string;
  jobId: string;
  customerId: string;
  customerName: string;
  serviceName: string;
  category: string;
  title: string;
  description: string;
  severity: "Low" | "Medium" | "High" | "Urgent";
  status: ComplaintStatus;
  assignedEmployeeId: string;
  createdAt: string;
  resolution: string;
  events: ComplaintEvent[];
};

const jobEvent = (id: string, at: string, actor: string, label: string, note: string): JobEvent => ({ id, at, actor, label, note });
const complaintEvent = (id: string, at: string, actor: string, label: string, note: string): ComplaintEvent => ({ id, at, actor, label, note });

export const initialJobs: Job[] = [
  { id: "JB-2047", bookingId: "BK-2047", customerId: "CUS-10479", customerName: "Phoenix Baker", serviceName: "Split AC cleaning & service", category: "Air Conditioning", scheduledAt: "01 Dec 2026, 9:00 AM", address: "#18, Lakeview Apartments, Whitefield", employeeId: "EMP-003", status: "In progress", priority: "High", workNotes: "Service both split AC units. Capture before and after cooling readings.", createdAt: "30 Nov 2026, 11:20 AM", events: [jobEvent("j1", "01 Dec 2026, 9:07 AM", "Rohan Das", "Job started", "Technician checked in at the customer address."), jobEvent("j2", "30 Nov 2026, 11:20 AM", "Aarav Mehta", "Job created", "Created from booking BK-2047 and assigned to Rohan Das.")] },
  { id: "JB-2044", bookingId: "BK-2044", customerId: "CUS-10482", customerName: "Olivia Rhye", serviceName: "Bathroom deep cleaning", category: "Cleaning", scheduledAt: "22 Nov 2026, 10:00 AM", address: "Flat 4B, Greenview Residency, Indiranagar", employeeId: "EMP-002", status: "Completed", priority: "Normal", workNotes: "Focus on tile grout. Customer requested fragrance-free products.", createdAt: "21 Nov 2026, 9:00 AM", events: [jobEvent("j3", "22 Nov 2026, 1:20 PM", "Priya Shah", "Job completed", "Checklist completed and customer handover recorded."), jobEvent("j4", "21 Nov 2026, 9:00 AM", "Aarav Mehta", "Job created", "Created from booking BK-2044.")] },
  { id: "JB-2045", bookingId: "BK-2045", customerId: "CUS-10398", customerName: "Demi Wilkinson", serviceName: "Pest control treatment", category: "Pest Control", scheduledAt: "03 Dec 2026, 11:00 AM", address: "A-702, Cedar Heights, HSR Layout", employeeId: "EMP-004", status: "Scheduled", priority: "High", workNotes: "Send customer the pre-service preparation checklist before dispatch.", createdAt: "30 Nov 2026, 2:25 PM", events: [jobEvent("j5", "30 Nov 2026, 2:25 PM", "Aarav Mehta", "Job created", "Created from booking BK-2045 and assigned to Dev Kumar.")] },
];

export const initialComplaints: Complaint[] = [
  { id: "CP-0318", bookingId: "BK-2043", jobId: "", customerId: "CUS-10479", customerName: "Phoenix Baker", serviceName: "Washing machine repair", category: "Missed appointment", title: "Technician did not arrive in the confirmed window", description: "The customer waited at home for the original appointment window and did not receive an arrival update. The visit has since been rescheduled.", severity: "High", status: "In Progress", assignedEmployeeId: "EMP-001", createdAt: "30 Nov 2026, 5:52 PM", resolution: "", events: [complaintEvent("c1", "30 Nov 2026, 6:05 PM", "Aarav Mehta", "Case assigned", "Assigned to the service manager for investigation."), complaintEvent("c2", "30 Nov 2026, 5:52 PM", "Customer support", "Complaint opened", "Customer reported a missed appointment.")] },
  { id: "CP-0317", bookingId: "BK-2044", jobId: "JB-2044", customerId: "CUS-10482", customerName: "Olivia Rhye", serviceName: "Bathroom deep cleaning", category: "Service quality", title: "One bathroom area needs a follow-up clean", description: "Customer reported residue around the shower fittings after the service and shared photos with support.", severity: "Medium", status: "Open", assignedEmployeeId: "EMP-002", createdAt: "23 Nov 2026, 9:18 AM", resolution: "", events: [complaintEvent("c3", "23 Nov 2026, 9:18 AM", "Customer support", "Complaint opened", "Linked to completed booking BK-2044 and job JB-2044.")] },
  { id: "CP-0316", bookingId: "BK-2047", jobId: "JB-2047", customerId: "CUS-10479", customerName: "Phoenix Baker", serviceName: "Split AC cleaning & service", category: "Billing", title: "Question about additional refrigerant charge", description: "Customer wants a breakdown of an additional charge before the payment is collected.", severity: "Low", status: "Escalated", assignedEmployeeId: "EMP-001", createdAt: "01 Dec 2026, 9:35 AM", resolution: "", events: [complaintEvent("c4", "01 Dec 2026, 9:52 AM", "Aarav Mehta", "Case escalated", "Escalated to the operations manager for a charge review."), complaintEvent("c5", "01 Dec 2026, 9:35 AM", "Customer support", "Complaint opened", "Customer requested an itemized explanation of the additional charge.")] },
  { id: "CP-0315", bookingId: "BK-2046", jobId: "", customerId: "CUS-10451", customerName: "Lana Steiner", serviceName: "Bathroom plumbing repair", category: "Scheduling", title: "Appointment time confirmation requested", description: "Customer asked support to confirm the arrival window and requested a call shortly before the technician departs.", severity: "Low", status: "Resolved", assignedEmployeeId: "EMP-001", createdAt: "01 Dec 2026, 8:10 AM", resolution: "Arrival window confirmed with the customer. Team will call 10 minutes before departure.", events: [complaintEvent("c6", "01 Dec 2026, 8:42 AM", "Aarav Mehta", "Complaint resolved", "Arrival window and call-ahead request confirmed with the customer."), complaintEvent("c7", "01 Dec 2026, 8:10 AM", "Customer support", "Complaint opened", "Customer asked for appointment confirmation.")] },
];

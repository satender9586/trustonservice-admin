export type EmployeeStatus = "Active" | "On leave" | "Inactive";
export type WorkEntry = { jobId: string; bookingId?: string; customerId?: string; service: string; customer: string; date: string; location: string; duration: string; status: "Completed" | "Cancelled"; rating?: number; note: string };
export type EmployeeCredential = { name: string; issuer: string; issuedOn: string; expiresOn: string; status: "Verified" | "Expiring soon" | "Expired" };
export type AttendanceEntry = { date: string; clockIn: string; clockOut: string; hours: string; status: "Present" | "Late" | "Leave" };

export type Employee = {
  id: string;
  name: string;
  email: string;
  phone: string;
  alternatePhone: string;
  role: string;
  department: string;
  team: string;
  status: EmployeeStatus;
  employmentType: "Full-time" | "Part-time" | "Contract";
  joinedAt: string;
  baseLocation: string;
  workZone: string;
  reportsTo: string;
  preferredLanguage: string;
  emergencyName: string;
  emergencyRelationship: string;
  emergencyPhone: string;
  notes: string;
  skills: string[];
  certifications: EmployeeCredential[];
  weeklySchedule: { day: string; hours: string; status: "Working" | "Off" }[];
  attendance: AttendanceEntry[];
  jobs: WorkEntry[];
  completedJobs: number;
  customerRating: number;
  attendanceRate: number;
  onTimeRate: number;
  firstTimeFixRate: number;
};

const standardWeek = [
  { day: "Monday", hours: "9:00 AM – 6:00 PM", status: "Working" as const },
  { day: "Tuesday", hours: "9:00 AM – 6:00 PM", status: "Working" as const },
  { day: "Wednesday", hours: "9:00 AM – 6:00 PM", status: "Working" as const },
  { day: "Thursday", hours: "9:00 AM – 6:00 PM", status: "Working" as const },
  { day: "Friday", hours: "9:00 AM – 6:00 PM", status: "Working" as const },
  { day: "Saturday", hours: "10:00 AM – 4:00 PM", status: "Working" as const },
  { day: "Sunday", hours: "Weekly off", status: "Off" as const },
];

const attendanceSample: AttendanceEntry[] = [
  { date: "30 Nov 2026", clockIn: "8:52 AM", clockOut: "5:58 PM", hours: "9h 06m", status: "Present" },
  { date: "29 Nov 2026", clockIn: "9:14 AM", clockOut: "6:02 PM", hours: "8h 48m", status: "Late" },
  { date: "28 Nov 2026", clockIn: "8:56 AM", clockOut: "4:12 PM", hours: "7h 16m", status: "Present" },
  { date: "27 Nov 2026", clockIn: "—", clockOut: "—", hours: "—", status: "Leave" },
  { date: "26 Nov 2026", clockIn: "8:49 AM", clockOut: "6:11 PM", hours: "9h 22m", status: "Present" },
];

export const initialEmployees: Employee[] = [
  {
    id: "EMP-001", name: "Aarav Mehta", email: "aarav.mehta@haven.example", phone: "+91 98765 12001", alternatePhone: "+91 98765 12002", role: "Service Manager", department: "Operations", team: "Operations", status: "Active", employmentType: "Full-time", joinedAt: "14 Feb 2022", baseLocation: "Indiranagar Hub", workZone: "East Bengaluru", reportsTo: "Nisha Rao · Operations Director", preferredLanguage: "English, Hindi, Kannada", emergencyName: "Neha Mehta", emergencyRelationship: "Spouse", emergencyPhone: "+91 98765 12003", notes: "Leads daily dispatch and technician escalations. Can approve customer service recovery up to the team limit.", skills: ["Team scheduling", "Customer escalation", "Quality assurance", "Field operations", "Service recovery"], certifications: [{ name: "First Aid & CPR", issuer: "St John Ambulance", issuedOn: "10 Jan 2025", expiresOn: "10 Jan 2027", status: "Verified" }, { name: "Field Safety Supervisor", issuer: "Haven Academy", issuedOn: "12 Mar 2024", expiresOn: "12 Mar 2027", status: "Verified" }], weeklySchedule: standardWeek, attendance: attendanceSample, jobs: [{ jobId: "JB-1102", service: "Daily dispatch and quality audit", customer: "Internal operations", date: "30 Nov 2026", location: "Indiranagar Hub", duration: "8h 30m", status: "Completed", rating: 5, note: "Closed the day with all assigned work orders accounted for." }, { jobId: "JB-1094", bookingId: "BK-2048", customerId: "CUS-10482", service: "Customer escalation follow-up", customer: "Olivia Rhye", date: "29 Nov 2026", location: "Indiranagar", duration: "45m", status: "Completed", rating: 5, note: "Resolved rescheduling request and confirmed the new appointment." }], completedJobs: 1248, customerRating: 4.9, attendanceRate: 98, onTimeRate: 96, firstTimeFixRate: 92,
  },
  {
    id: "EMP-002", name: "Priya Shah", email: "priya.shah@haven.example", phone: "+91 98450 22012", alternatePhone: "—", role: "Senior Cleaning Specialist", department: "Home Cleaning", team: "Willow", status: "Active", employmentType: "Full-time", joinedAt: "03 Jul 2023", baseLocation: "Indiranagar Hub", workZone: "East & Central Bengaluru", reportsTo: "Aarav Mehta · Service Manager", preferredLanguage: "English, Hindi, Gujarati", emergencyName: "Kiran Shah", emergencyRelationship: "Parent", emergencyPhone: "+91 98450 22013", notes: "Senior team lead for deep cleaning bookings. Experienced with move-in and post-renovation cleaning.", skills: ["Deep home cleaning", "Kitchen degreasing", "Bathroom sanitization", "Team mentoring", "Customer handover"], certifications: [{ name: "Professional Cleaning Technician", issuer: "Haven Academy", issuedOn: "18 Jul 2023", expiresOn: "18 Jul 2027", status: "Verified" }, { name: "Chemical Handling & PPE", issuer: "SafeWork India", issuedOn: "20 Aug 2024", expiresOn: "20 Aug 2026", status: "Expiring soon" }], weeklySchedule: standardWeek, attendance: attendanceSample, jobs: [{ jobId: "JB-1088", bookingId: "BK-2048", customerId: "CUS-10482", service: "Deep home cleaning", customer: "Olivia Rhye", date: "01 Dec 2026", location: "Indiranagar", duration: "4h 10m", status: "Completed", rating: 5, note: "Customer requested extra attention to tile grout." }, { jobId: "JB-1074", bookingId: "BK-2045", customerId: "CUS-10398", service: "Move-in cleaning", customer: "Demi Wilkinson", date: "28 Nov 2026", location: "HSR Layout", duration: "5h 20m", status: "Completed", rating: 5, note: "Handover checklist completed with customer." }, { jobId: "JB-1058", bookingId: "BK-2046", customerId: "CUS-10451", service: "Kitchen deep cleaning", customer: "Lana Steiner", date: "25 Nov 2026", location: "Koramangala", duration: "2h 45m", status: "Completed", rating: 4, note: "Used fragrance-free products per customer preference." }], completedJobs: 786, customerRating: 4.9, attendanceRate: 97, onTimeRate: 94, firstTimeFixRate: 96,
  },
  {
    id: "EMP-003", name: "Rohan Das", email: "rohan.das@haven.example", phone: "+91 99001 33023", alternatePhone: "—", role: "HVAC Technician", department: "Appliance Repair", team: "Cedar", status: "Active", employmentType: "Full-time", joinedAt: "11 Sep 2022", baseLocation: "Whitefield Hub", workZone: "East Bengaluru", reportsTo: "Aarav Mehta · Service Manager", preferredLanguage: "English, Hindi, Bengali", emergencyName: "Mina Das", emergencyRelationship: "Spouse", emergencyPhone: "+91 99001 33024", notes: "Qualified to work on split and window AC systems. Confirm safe access to outdoor units before dispatch.", skills: ["Split AC service", "Window AC repair", "Refrigerant handling", "Electrical diagnostics", "Customer education"], certifications: [{ name: "Refrigerant Handling Level II", issuer: "Skill India", issuedOn: "07 Oct 2023", expiresOn: "07 Oct 2026", status: "Expired" }, { name: "Electrical Safety at Work", issuer: "Haven Academy", issuedOn: "13 Feb 2025", expiresOn: "13 Feb 2027", status: "Verified" }], weeklySchedule: standardWeek, attendance: attendanceSample, jobs: [{ jobId: "JB-1084", bookingId: "BK-2047", customerId: "CUS-10479", service: "Split AC maintenance", customer: "Phoenix Baker", date: "01 Dec 2026", location: "Whitefield", duration: "1h 25m", status: "Completed", rating: 5, note: "Serviced two indoor units and documented cooling readings." }, { jobId: "JB-1071", customerId: "CUS-10479", service: "AC cooling diagnosis", customer: "Phoenix Baker", date: "28 Nov 2026", location: "Marathahalli", duration: "1h 10m", status: "Completed", rating: 4, note: "Shared repair estimate; customer approved drain-line repair." }], completedJobs: 632, customerRating: 4.8, attendanceRate: 94, onTimeRate: 91, firstTimeFixRate: 89,
  },
  {
    id: "EMP-004", name: "Dev Kumar", email: "dev.kumar@haven.example", phone: "+91 97422 44034", alternatePhone: "+91 97422 44035", role: "Plumbing Specialist", department: "Plumbing", team: "Maple", status: "Active", employmentType: "Contract", joinedAt: "16 Apr 2024", baseLocation: "Koramangala Hub", workZone: "South Bengaluru", reportsTo: "Aarav Mehta · Service Manager", preferredLanguage: "English, Kannada, Tamil", emergencyName: "Ravi Kumar", emergencyRelationship: "Sibling", emergencyPhone: "+91 97422 44036", notes: "Carries standard fixture fittings. Parts beyond the standard kit require customer approval before purchase.", skills: ["Fixture installation", "Leak detection", "Drain clearing", "Water pressure diagnosis", "Pipe repair"], certifications: [{ name: "Domestic Plumbing Technician", issuer: "NSDC", issuedOn: "22 Apr 2024", expiresOn: "22 Apr 2027", status: "Verified" }], weeklySchedule: standardWeek, attendance: attendanceSample, jobs: [{ jobId: "JB-1080", service: "Bathroom plumbing repair", customer: "Lana Steiner", date: "29 Nov 2026", location: "Koramangala", duration: "1h 35m", status: "Completed", rating: 5, note: "Replaced shower mixer cartridge and confirmed water pressure." }, { jobId: "JB-1066", service: "Kitchen tap repair", customer: "Grace Hall", date: "27 Nov 2026", location: "Jayanagar", duration: "55m", status: "Completed", rating: 5, note: "Replaced worn washer; no further leak observed." }], completedJobs: 418, customerRating: 4.9, attendanceRate: 96, onTimeRate: 95, firstTimeFixRate: 94,
  },
  {
    id: "EMP-005", name: "Sara Khan", email: "sara.khan@haven.example", phone: "+91 98451 55045", alternatePhone: "—", role: "Appliance Repair Technician", department: "Appliance Repair", team: "Cedar", status: "On leave", employmentType: "Full-time", joinedAt: "08 Jan 2024", baseLocation: "Whitefield Hub", workZone: "East & North Bengaluru", reportsTo: "Rohan Das · Team Lead", preferredLanguage: "English, Hindi, Urdu", emergencyName: "Imran Khan", emergencyRelationship: "Parent", emergencyPhone: "+91 98451 55046", notes: "Currently on approved leave through 04 Dec 2026. Do not assign new jobs before return.", skills: ["Washing machine repair", "Refrigerator diagnostics", "Small appliance repair", "Electrical testing"], certifications: [{ name: "Home Appliance Service Technician", issuer: "Haven Academy", issuedOn: "15 Feb 2024", expiresOn: "15 Feb 2027", status: "Verified" }], weeklySchedule: standardWeek, attendance: [{ date: "30 Nov 2026", clockIn: "—", clockOut: "—", hours: "—", status: "Leave" }, ...attendanceSample.slice(1)], jobs: [{ jobId: "JB-1049", service: "Washing machine repair", customer: "Phoenix Baker", date: "24 Nov 2026", location: "Whitefield", duration: "1h 15m", status: "Completed", rating: 5, note: "Cleaned drain pump and verified full wash cycle." }], completedJobs: 291, customerRating: 4.8, attendanceRate: 95, onTimeRate: 93, firstTimeFixRate: 91,
  },
  {
    id: "EMP-006", name: "Meera Patel", email: "meera.patel@haven.example", phone: "+91 98452 66056", alternatePhone: "—", role: "Cleaning Specialist", department: "Home Cleaning", team: "Willow", status: "Active", employmentType: "Part-time", joinedAt: "26 May 2025", baseLocation: "Indiranagar Hub", workZone: "Central Bengaluru", reportsTo: "Priya Shah · Senior Specialist", preferredLanguage: "English, Hindi", emergencyName: "Anil Patel", emergencyRelationship: "Spouse", emergencyPhone: "+91 98452 66057", notes: "Part-time schedule, available weekdays and alternate Saturdays. Strong customer feedback for kitchen services.", skills: ["Home cleaning", "Kitchen cleaning", "Bathroom cleaning", "Customer care"], certifications: [{ name: "Professional Cleaning Technician", issuer: "Haven Academy", issuedOn: "02 Jun 2025", expiresOn: "02 Jun 2027", status: "Verified" }], weeklySchedule: standardWeek.map((entry, index) => index === 5 ? { day: "Saturday", hours: "Alternate Saturdays", status: "Working" as const } : entry), attendance: attendanceSample, jobs: [{ jobId: "JB-1078", service: "Kitchen deep cleaning", customer: "Candice Wu", date: "29 Nov 2026", location: "Jayanagar", duration: "2h 20m", status: "Completed", rating: 5, note: "Customer left a positive review after handover." }], completedJobs: 164, customerRating: 4.9, attendanceRate: 99, onTimeRate: 98, firstTimeFixRate: 97,
  },
];

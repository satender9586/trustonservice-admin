export type ServiceStatus = "Active" | "Draft" | "Inactive";

export type ServiceRecord = {
  id: string;
  name: string;
  category: string;
  serviceType: string;
  code: string;
  description: string;
  startingPrice: number;
  durationMinutes: number;
  status: ServiceStatus;
  bookings: number;
  taxRate: number;
  coverage: string[];
  includes: string[];
  preparation: string;
};

export const defaultServiceCategories = ["Air Conditioning", "Appliance Repair", "Cleaning", "Electrical", "Painting", "Pest Control", "Plumbing"];

export const initialServices: ServiceRecord[] = [
  { id: "split-ac-service", name: "Split AC cleaning & service", category: "Air Conditioning", serviceType: "Maintenance", code: "AC-SPL-001", description: "A complete preventive maintenance visit for wall-mounted split air conditioners. A trained technician inspects, cleans, and tests the indoor and outdoor units to keep cooling efficient.", startingPrice: 799, durationMinutes: 75, status: "Active", bookings: 286, taxRate: 18, coverage: ["Indoor unit", "Outdoor unit", "Drain line"], includes: ["Air filter wash and refit", "Evaporator coil surface cleaning", "Drain tray and drain line check", "Cooling performance and remote check"], preparation: "Keep the area around both AC units clear. The technician may need access to an exterior balcony or service ledge." },
  { id: "window-ac-service", name: "Window AC cleaning & service", category: "Air Conditioning", serviceType: "Maintenance", code: "AC-WIN-002", description: "Routine cleaning and inspection of a window air conditioner, including its filter, accessible coils, drain, and cooling operation.", startingPrice: 699, durationMinutes: 60, status: "Active", bookings: 142, taxRate: 18, coverage: ["Window AC unit", "Accessible filter and coil"], includes: ["Filter cleaning", "Accessible coil cleaning", "Drain and cooling check"], preparation: "Move furniture away from the AC and keep the window area accessible." },
  { id: "split-ac-install", name: "Split AC installation", category: "Air Conditioning", serviceType: "Installation", code: "AC-SPL-003", description: "Professional installation of a new split AC unit with standard mounting and commissioning. Site requirements are confirmed before the appointment.", startingPrice: 2499, durationMinutes: 180, status: "Active", bookings: 94, taxRate: 18, coverage: ["Indoor unit mounting", "Outdoor unit placement", "Standard copper piping up to 3 metres"], includes: ["Bracket and level check", "Drain routing", "Vacuum and leak test", "Cooling test and handover"], preparation: "Keep the installation wall clear and confirm society approval for outdoor unit placement. Extra piping or civil work is quoted separately." },
  { id: "ac-gas-refill", name: "AC gas inspection & refill", category: "Air Conditioning", serviceType: "Repair", code: "AC-GAS-004", description: "Cooling and refrigerant inspection for split or window AC units. The technician checks for leaks and shares a quote before any refrigerant top-up.", startingPrice: 1499, durationMinutes: 90, status: "Active", bookings: 68, taxRate: 18, coverage: ["Split AC", "Window AC"], includes: ["Cooling pressure check", "Accessible leak inspection", "Refrigerant top-up when approved", "Post-service cooling test"], preparation: "The starting price covers inspection and standard refrigerant top-up. Leak repair and additional refrigerant are quoted separately." },
  { id: "washing-machine-repair", name: "Washing machine repair", category: "Appliance Repair", serviceType: "Repair", code: "AP-WM-001", description: "In-home diagnosis and repair for common front-load and top-load washing machine faults. Parts and additional labour are approved with the customer before work begins.", startingPrice: 499, durationMinutes: 60, status: "Active", bookings: 173, taxRate: 18, coverage: ["Front-load washing machines", "Top-load washing machines", "Semi-automatic machines"], includes: ["Fault diagnosis", "Basic electrical and hose inspection", "Repair estimate before work", "Functional test after repair"], preparation: "Keep the machine switched off but connected to water and power. Please share the brand and issue while booking." },
  { id: "refrigerator-repair", name: "Refrigerator repair", category: "Appliance Repair", serviceType: "Repair", code: "AP-REF-002", description: "Home visit for refrigerator diagnosis and repair, covering common cooling, noise, thermostat, and drainage issues.", startingPrice: 499, durationMinutes: 60, status: "Active", bookings: 116, taxRate: 18, coverage: ["Single-door refrigerators", "Double-door refrigerators", "Side-by-side refrigerators"], includes: ["Fault diagnosis", "Cooling and seal inspection", "Repair estimate", "Temperature check after repair"], preparation: "Share the brand, approximate age, and symptoms. Do not unplug the refrigerator unless it is unsafe to operate." },
  { id: "deep-home-clean", name: "Deep home cleaning", category: "Cleaning", serviceType: "Cleaning", code: "CL-HOME-001", description: "A detailed top-to-bottom clean for occupied homes, delivered by a trained team using home-safe cleaning products.", startingPrice: 2499, durationMinutes: 240, status: "Active", bookings: 324, taxRate: 18, coverage: ["Living and bedrooms", "Kitchen exterior surfaces", "Bathrooms", "Floors and reachable surfaces"], includes: ["Dusting reachable surfaces", "Floor vacuum and mop", "Bathroom fixture cleaning", "Kitchen counter and exterior wipe-down"], preparation: "Please secure valuables and personal documents. Internal cabinets and appliance interiors are not included unless added to the booking." },
  { id: "bathroom-plumbing", name: "Bathroom plumbing repair", category: "Plumbing", serviceType: "Repair", code: "PL-BATH-001", description: "On-site diagnosis for common bathroom leaks, tap issues, flush problems, and shower fittings, with a clear quote before repairs.", startingPrice: 399, durationMinutes: 60, status: "Active", bookings: 207, taxRate: 18, coverage: ["Taps and mixers", "Flush tanks", "Shower fittings", "Visible pipe connections"], includes: ["Leak and fixture inspection", "Basic adjustment", "Repair estimate", "Water flow test"], preparation: "Keep the affected fixture accessible. Replacement parts and concealed pipe repairs are quoted separately." },
  { id: "home-electrical-check", name: "Home electrical safety check", category: "Electrical", serviceType: "Inspection", code: "EL-SAFE-001", description: "A household electrical safety visit covering accessible switches, sockets, and the distribution board, followed by a written list of recommended fixes.", startingPrice: 999, durationMinutes: 90, status: "Draft", bookings: 0, taxRate: 18, coverage: ["Accessible switches and sockets", "Main distribution board", "Visible wiring condition"], includes: ["Visual safety inspection", "Basic socket test", "Issue summary", "Repair recommendations"], preparation: "Ensure safe access to the distribution board. This inspection does not include rewiring or replacement parts." },
];

export function createServiceId(name: string) {
  const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "service";
  return `${base}-${Date.now().toString(36)}`;
}


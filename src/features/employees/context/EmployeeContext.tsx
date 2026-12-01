import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { initialEmployees, type Employee } from "../../../services/employeeService";

type NewEmployee = Pick<Employee, "name" | "email" | "phone" | "role" | "department" | "team" | "employmentType" | "joinedAt" | "baseLocation" | "workZone">;
type EmployeeContextValue = { employees: Employee[]; addEmployee: (employee: NewEmployee) => Employee };
const EmployeeContext = createContext<EmployeeContextValue | null>(null);
const STORAGE_KEY = "haven.admin.employee-directory.v1";

function readEmployees(): Employee[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed as Employee[];
    }
  } catch {
    // Invalid browser data falls back to the sample employee directory.
  }
  return initialEmployees;
}

export function EmployeeProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>(readEmployees);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
    } catch {
      // Keep the directory available for the current session if storage is unavailable.
    }
  }, [employees]);

  const value = useMemo<EmployeeContextValue>(() => ({
    employees,
    addEmployee: (input) => {
      const employee: Employee = {
        ...input,
        id: `EMP-${Date.now().toString().slice(-6)}`,
        alternatePhone: "—",
        status: "Active",
        reportsTo: "Not assigned",
        preferredLanguage: "Not specified",
        emergencyName: "Not provided",
        emergencyRelationship: "Not provided",
        emergencyPhone: "Not provided",
        notes: "Profile created. Add skills, emergency contact, and credentials when available.",
        skills: [],
        certifications: [],
        weeklySchedule: [
          { day: "Monday", hours: "9:00 AM – 6:00 PM", status: "Working" as const },
          { day: "Tuesday", hours: "9:00 AM – 6:00 PM", status: "Working" as const },
          { day: "Wednesday", hours: "9:00 AM – 6:00 PM", status: "Working" as const },
          { day: "Thursday", hours: "9:00 AM – 6:00 PM", status: "Working" as const },
          { day: "Friday", hours: "9:00 AM – 6:00 PM", status: "Working" as const },
          { day: "Saturday", hours: "Weekly off", status: "Off" as const },
          { day: "Sunday", hours: "Weekly off", status: "Off" as const },
        ],
        attendance: [],
        jobs: [],
        completedJobs: 0,
        customerRating: 0,
        attendanceRate: 100,
        onTimeRate: 100,
        firstTimeFixRate: 0,
      };
      setEmployees((current) => [employee, ...current]);
      return employee;
    },
  }), [employees]);

  return <EmployeeContext.Provider value={value}>{children}</EmployeeContext.Provider>;
}

export function useEmployees() {
  const context = useContext(EmployeeContext);
  if (!context) throw new Error("useEmployees must be used within EmployeeProvider");
  return context;
}

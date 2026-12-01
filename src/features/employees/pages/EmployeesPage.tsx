import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, Button, Dialog, Icon, MetricCard, PageHeader, Panel, StatusBadge } from "../../../shared/components/ui";
import { useEmployees } from "../context/EmployeeContext";
import type { Employee } from "../../../services/employeeService";

const initials = (name: string) => name.split(" ").map((part) => part[0]).slice(0, 2).join("");
const tones = ["green", "blue", "amber", "rose"] as const;
const inputStyle = "h-10 w-full rounded-lg border border-border bg-white px-3 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10";
const labelStyle = "mb-1.5 block text-xs font-semibold text-[#30443b]";

export default function EmployeesPage() {
  const { employees, addEmployee } = useEmployees();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [departmentFilter, setDepartmentFilter] = useState("All departments");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [notice, setNotice] = useState("");
  const departments = [...new Set(employees.map((employee) => employee.department))].sort();
  const visibleEmployees = useMemo(() => employees.filter((employee) => {
    const searchValues = [employee.id, employee.name, employee.email, employee.phone, employee.role, employee.team, employee.workZone];
    return searchValues.some((value) => value.toLowerCase().includes(query.toLowerCase()))
      && (statusFilter === "All statuses" || employee.status === statusFilter)
      && (departmentFilter === "All departments" || employee.department === departmentFilter);
  }), [departmentFilter, employees, query, statusFilter]);

  const createEmployee = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const employee = addEmployee({
      name: String(formData.get("name")).trim(),
      email: String(formData.get("email")).trim(),
      phone: String(formData.get("phone")).trim(),
      role: String(formData.get("role")),
      department: String(formData.get("department")),
      team: String(formData.get("team")),
      employmentType: String(formData.get("employmentType")) as Employee["employmentType"],
      joinedAt: new Date(`${String(formData.get("joinedAt"))}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      baseLocation: String(formData.get("baseLocation")).trim(),
      workZone: String(formData.get("workZone")).trim(),
    });
    setShowCreateDialog(false);
    setNotice(`${employee.name} was added to the employee directory.`);
    navigate(`/employees/${employee.id}`);
  };

  const activeCount = employees.filter((employee) => employee.status === "Active").length;
  const onLeaveCount = employees.filter((employee) => employee.status === "On leave").length;
  const ratedEmployees = employees.filter((employee) => employee.customerRating > 0);
  const averageRating = ratedEmployees.length ? ratedEmployees.reduce((sum, employee) => sum + employee.customerRating, 0) / ratedEmployees.length : 0;

  return <>
    <PageHeader title="Employee directory" description="Manage employee profiles, teams, availability, qualifications, and work performance." action="Add employee" onAction={() => setShowCreateDialog(true)} />
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Team members" value={employees.length.toString()} change={`${activeCount} active`} tone="blue" icon="users"/>
      <MetricCard label="Available team" value={activeCount.toString()} change="Eligible for assignment" tone="green" icon="check"/>
      <MetricCard label="On leave" value={onLeaveCount.toString()} change="Current approved leave" tone="amber" icon="calendar"/>
      <MetricCard label="Customer rating" value={averageRating ? `${averageRating.toFixed(1)} / 5` : "—"} change="Across rated employees" tone="green" icon="star"/>
    </div>

    <Panel className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-6"><div><h2 className="text-sm font-bold text-ink">All employees</h2><p className="mt-1 text-xs text-muted">{visibleEmployees.length} of {employees.length} employee profiles · Open a row for the full record</p></div><span className="rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold text-brand">{departments.length} departments</span></div>
      <div className="grid gap-3 border-t border-border bg-[#fcfdfc] p-4 md:grid-cols-[minmax(240px,1fr)_190px_210px] sm:px-6">
        <label className="relative min-w-0"><Icon name="search" size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa59e]"/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, ID, role, team, or zone" className={inputStyle + " pl-9"}/></label>
        <select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)} aria-label="Filter by department" className={inputStyle}><option>All departments</option>{departments.map((department) => <option key={department}>{department}</option>)}</select>
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by employment status" className={inputStyle}><option>All statuses</option><option>Active</option><option>On leave</option><option>Inactive</option></select>
      </div>
      {notice && <div role="status" className="mx-5 my-3 flex items-center gap-2 rounded-lg bg-[#eaf5ee] px-3 py-2 text-xs font-medium text-[#28764d] sm:mx-6"><Icon name="check" size={15}/>{notice}</div>}
      <div className="overflow-x-auto"><table className="w-full min-w-[1000px] border-collapse text-left"><thead><tr className="border-y border-border bg-[#fafbf9]">{["Employee", "Role & team", "Work zone", "Employment", "Jobs completed", "Rating", "Status"].map((heading) => <th key={heading} className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.07em] text-muted">{heading}</th>)}</tr></thead><tbody>{visibleEmployees.length ? visibleEmployees.map((employee, index) => <tr key={employee.id} role="link" tabIndex={0} aria-label={`View complete employee profile for ${employee.name}`} onClick={() => navigate(`/employees/${employee.id}`)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); navigate(`/employees/${employee.id}`); } }} className="cursor-pointer border-b border-[#edf0ed] last:border-0 hover:bg-[#f6faf7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand">
        <td className="px-5 py-4"><div className="flex items-center gap-3"><Avatar initials={initials(employee.name)} tone={tones[index % tones.length]}/><div><span className="block text-xs font-semibold text-ink">{employee.name}</span><span className="mt-1 block text-[10px] text-muted">{employee.id} · {employee.email}</span></div></div></td>
        <td className="px-5 py-4"><span className="block text-xs font-medium text-ink">{employee.role}</span><span className="mt-1 block text-[10px] text-muted">{employee.team} team · {employee.department}</span></td>
        <td className="px-5 py-4"><span className="block text-xs text-ink">{employee.workZone}</span><span className="mt-1 block text-[10px] text-muted">Base: {employee.baseLocation}</span></td>
        <td className="px-5 py-4"><span className="block text-xs text-ink">{employee.employmentType}</span><span className="mt-1 block text-[10px] text-muted">Since {employee.joinedAt}</span></td>
        <td className="px-5 py-4 text-xs font-semibold text-ink">{employee.completedJobs.toLocaleString("en-IN")}</td>
        <td className="px-5 py-4"><span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">{employee.customerRating ? <><Icon name="star" size={13} className="fill-[#e3af49] text-[#e3af49]"/>{employee.customerRating.toFixed(1)}</> : "No rating"}</span></td>
        <td className="px-5 py-4"><StatusBadge value={employee.status}/></td>
      </tr>) : <tr><td colSpan={7} className="px-5 py-14 text-center text-sm text-muted">No employees match these filters.</td></tr>}</tbody></table></div>
      <div className="border-t border-border px-5 py-3 text-xs text-muted sm:px-6">Employee profile data is saved in this browser for this prototype.</div>
    </Panel>

    <Dialog open={showCreateDialog} title="Add employee" description="Create an employee record and set up their team assignment." onClose={() => setShowCreateDialog(false)} className="max-w-2xl">
      <form onSubmit={createEmployee} className="space-y-4"><div className="grid gap-4 sm:grid-cols-2">
        <div><label className={labelStyle} htmlFor="employee-name">Full name *</label><input autoFocus required id="employee-name" name="name" placeholder="e.g. Alex Morgan" className={inputStyle}/></div>
        <div><label className={labelStyle} htmlFor="employee-email">Work email *</label><input required type="email" id="employee-email" name="email" placeholder="name@company.com" className={inputStyle}/></div>
        <div><label className={labelStyle} htmlFor="employee-phone">Phone number *</label><input required type="tel" id="employee-phone" name="phone" placeholder="+91 98765 43210" className={inputStyle}/></div>
        <div><label className={labelStyle} htmlFor="employee-role">Role *</label><input required id="employee-role" name="role" placeholder="e.g. HVAC Technician" className={inputStyle}/></div>
        <div><label className={labelStyle} htmlFor="employee-department">Department *</label><select required id="employee-department" name="department" defaultValue="" className={inputStyle}><option value="" disabled>Select department</option><option>Operations</option><option>Home Cleaning</option><option>Appliance Repair</option><option>Plumbing</option><option>Electrical</option><option>Customer Support</option></select></div>
        <div><label className={labelStyle} htmlFor="employee-team">Team *</label><select required id="employee-team" name="team" defaultValue="" className={inputStyle}><option value="" disabled>Assign a team</option><option>Operations</option><option>Willow</option><option>Cedar</option><option>Maple</option><option>Unassigned</option></select></div>
        <div><label className={labelStyle} htmlFor="employee-type">Employment type</label><select id="employee-type" name="employmentType" className={inputStyle}><option>Full-time</option><option>Part-time</option><option>Contract</option></select></div>
        <div><label className={labelStyle} htmlFor="employee-start">Start date *</label><input required type="date" id="employee-start" name="joinedAt" className={inputStyle}/></div>
        <div><label className={labelStyle} htmlFor="employee-base">Base location *</label><input required id="employee-base" name="baseLocation" placeholder="e.g. Whitefield Hub" className={inputStyle}/></div>
        <div><label className={labelStyle} htmlFor="employee-zone">Service zone *</label><input required id="employee-zone" name="workZone" placeholder="e.g. East Bengaluru" className={inputStyle}/></div>
      </div><div className="flex justify-end gap-2 border-t border-border pt-4"><Button variant="secondary" onClick={() => setShowCreateDialog(false)}>Cancel</Button><Button type="submit"><Icon name="plus" size={16}/>Create employee</Button></div></form>
    </Dialog>
  </>;
}

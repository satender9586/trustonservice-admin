import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, Button, Dialog, Icon, MetricCard, PageHeader, Panel, StatusBadge } from "../../../shared/components/ui";
import { useServiceCatalog } from "../context/ServiceCatalogContext";
import { formatCurrency, formatDuration } from "../../../shared/utils/formatters";

const textField = "h-10 w-full rounded-lg border border-border bg-white px-3 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10";
const fieldLabel = "mb-1.5 block text-xs font-semibold text-[#30443b]";

export default function ServicesPage() {
  const { services, categories, addService, addCategory } = useServiceCatalog();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [availabilityFilter, setAvailabilityFilter] = useState("All services");
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [newCategorySelected, setNewCategorySelected] = useState(false);
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const filteredServices = useMemo(() => services.filter((service) => {
    const matchesSearch = [service.name, service.category, service.code, service.serviceType].some((field) => field.toLowerCase().includes(search.toLowerCase()));
    const matchesAvailability = availabilityFilter === "All services" || service.status === availabilityFilter;
    return matchesSearch && matchesAvailability && (categoryFilter === "All categories" || service.category === categoryFilter);
  }), [availabilityFilter, categoryFilter, search, services]);

  const handleCreateService = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const rawCategory = String(formData.get("category") ?? "");
    const category = rawCategory === "__create__" ? String(formData.get("newCategory") ?? "").trim() : rawCategory;
    const name = String(formData.get("name") ?? "").trim();
    if (!name || !category) return;
    if (rawCategory === "__create__") addCategory(category);
    const codePrefix = category.split(/\s+/).map((word) => word.slice(0, 2)).join("").toUpperCase();
    const service = addService({
      name,
      category,
      serviceType: String(formData.get("serviceType") ?? "Maintenance"),
      code: `${codePrefix}-${Date.now().toString().slice(-5)}`,
      description: String(formData.get("description") ?? "").trim(),
      startingPrice: Number(formData.get("startingPrice")),
      durationMinutes: Number(formData.get("durationMinutes")),
      status: String(formData.get("status")) as "Active" | "Inactive" | "Draft",
      taxRate: Number(formData.get("taxRate")),
      coverage: String(formData.get("coverage") ?? "").split("\n").map((item) => item.trim()).filter(Boolean),
      includes: String(formData.get("includes") ?? "").split("\n").map((item) => item.trim()).filter(Boolean),
      preparation: String(formData.get("preparation") ?? "").trim() || "No special preparation required.",
    });
    setShowServiceForm(false);
    setNewCategorySelected(false);
    setNotice(`${service.name} was added to the service catalog.`);
    window.setTimeout(() => setNotice(""), 4000);
  };

  const averagePrice = services.length ? Math.round(services.reduce((sum, service) => sum + service.startingPrice, 0) / services.length) : 0;
  const totalBookings = services.reduce((sum, service) => sum + service.bookings, 0);

  return <>
    <PageHeader title="Service catalog" description="Manage service categories, offerings, pricing, and customer-facing details." action="Add service" onAction={() => setShowServiceForm(true)} />
    <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Active services" value={String(services.filter((service) => service.status === "Active").length)} change={`${services.length} total offerings`} tone="green" icon="wrench"/>
      <MetricCard label="Service categories" value={String(categories.length)} change="Organized catalog" tone="blue" icon="grid"/>
      <MetricCard label="Bookings served" value={totalBookings.toLocaleString("en-IN")} change="Across all services" tone="amber" icon="calendar"/>
      <MetricCard label="Average starting price" value={formatCurrency(averagePrice)} change="Before applicable tax" tone="green" icon="wallet"/>
    </div>

    <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Filter services by availability">{["All services", "Active", "Inactive", "Draft"].map((status) => { const count = status === "All services" ? services.length : services.filter((service) => service.status === status).length; return <button key={status} role="tab" aria-selected={availabilityFilter === status} onClick={() => setAvailabilityFilter(status)} className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${availabilityFilter === status ? "border-brand bg-brand-soft text-brand" : "border-border bg-white text-muted hover:bg-page hover:text-ink"}`}>{status}<span className={`rounded-full px-1.5 py-0.5 text-[10px] ${availabilityFilter === status ? "bg-white/80 text-brand" : "bg-page text-muted"}`}>{count}</span></button>; })}</div>

    <Panel className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:px-6"><div><h2 className="text-sm font-bold text-ink">All services</h2><p className="mt-1 text-xs text-muted">Select a service to view its full setup and operating details.</p></div><span className="rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold text-brand">{filteredServices.length} offerings</span></div>
      <div className="flex flex-col gap-3 border-t border-border bg-[#fcfdfc] p-4 sm:flex-row sm:px-6">
        <label className="relative min-w-0 flex-1"><Icon name="search" size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa59e]"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search service, category, or code" className={textField + " pl-9"}/></label>
        <label className="flex h-10 items-center gap-2 rounded-lg border border-border bg-white px-3 text-xs text-muted"><Icon name="filter" size={16}/><span className="sr-only">Filter category</span><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="max-w-48 bg-transparent text-xs font-semibold text-ink outline-none"><option>All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
      </div>
      {notice && <div role="status" className="mx-5 my-3 flex items-center gap-2 rounded-lg bg-[#eaf5ee] px-3 py-2 text-xs font-medium text-[#28764d] sm:mx-6"><Icon name="check" size={15}/>{notice}</div>}
      <div className="overflow-x-auto"><table className="w-full min-w-[960px] border-collapse text-left"><thead><tr className="border-y border-border bg-[#fafbf9]">{["Service", "Category", "Type", "Duration", "Starting price", "Bookings", "Status"].map((heading) => <th key={heading} className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.07em] text-muted">{heading}</th>)}</tr></thead><tbody>{filteredServices.length ? filteredServices.map((service, index) => <tr key={service.id} onClick={() => navigate(`/services/${service.id}`)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); navigate(`/services/${service.id}`); } }} role="link" tabIndex={0} aria-label={`View details for ${service.name}`} className="cursor-pointer border-b border-[#edf0ed] last:border-0 hover:bg-[#f6faf7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand">
        <td className="px-5 py-4"><div className="flex items-center gap-3"><Avatar initials={service.category.split(/\s+/).map((word) => word[0]).slice(0, 2).join("")} tone={(["green", "blue", "amber", "rose"] as const)[index % 4]}/><div><span className="text-xs font-semibold text-ink">{service.name}</span><span className="mt-1 block text-[10px] text-muted">{service.code}</span></div></div></td>
        <td className="px-5 py-4 text-xs text-[#66746d]">{service.category}</td><td className="px-5 py-4"><span className="rounded-full bg-[#f1f3f2] px-2.5 py-1 text-[10px] font-medium text-[#66746d]">{service.serviceType}</span></td><td className="px-5 py-4 text-xs text-[#66746d]">{formatDuration(service.durationMinutes)}</td><td className="px-5 py-4 text-xs font-semibold text-ink">{formatCurrency(service.startingPrice)}</td><td className="px-5 py-4 text-xs text-[#66746d]">{service.bookings.toLocaleString("en-IN")}</td><td className="px-5 py-4"><StatusBadge value={service.status}/></td>
      </tr>) : <tr><td colSpan={7} className="px-5 py-14 text-center text-sm text-muted">No services match your search.</td></tr>}</tbody></table></div>
      <div className="border-t border-border px-5 py-3 text-xs text-muted sm:px-6">Catalog changes are saved in this browser. Connect a service API for shared production data.</div>
    </Panel>

    <Dialog open={showServiceForm} title="Add a service" description="Create a service offering and organize it under a category." onClose={() => { setShowServiceForm(false); setNewCategorySelected(false); }} className="max-w-2xl">
      <form onSubmit={handleCreateService} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className={fieldLabel} htmlFor="service-name">Service name <span className="text-[#c35d51]">*</span></label><input autoFocus required id="service-name" name="name" placeholder="e.g. Split AC installation" className={textField}/></div>
          <div><label className={fieldLabel} htmlFor="service-category">Category <span className="text-[#c35d51]">*</span></label><select required id="service-category" name="category" defaultValue="" onChange={(event) => setNewCategorySelected(event.target.value === "__create__")} className={textField}><option value="" disabled>Select a category</option>{categories.map((category) => <option key={category}>{category}</option>)}<option value="__create__">＋ Create a new category</option></select></div>
          {newCategorySelected && <div><label className={fieldLabel} htmlFor="new-category">New category name <span className="text-[#c35d51]">*</span></label><input required id="new-category" name="newCategory" placeholder="e.g. Water Purification" className={textField}/></div>}
          <div><label className={fieldLabel} htmlFor="service-type">Service type</label><select id="service-type" name="serviceType" className={textField}><option>Maintenance</option><option>Repair</option><option>Installation</option><option>Cleaning</option><option>Inspection</option></select></div>
          <div><label className={fieldLabel} htmlFor="service-price">Starting price (₹) <span className="text-[#c35d51]">*</span></label><input required min="0" step="1" type="number" id="service-price" name="startingPrice" placeholder="799" className={textField}/></div>
          <div><label className={fieldLabel} htmlFor="service-duration">Estimated duration (minutes) <span className="text-[#c35d51]">*</span></label><input required min="15" step="15" type="number" id="service-duration" name="durationMinutes" placeholder="60" className={textField}/></div>
          <div><label className={fieldLabel} htmlFor="service-tax">Tax rate (%)</label><input min="0" max="100" step="0.1" type="number" id="service-tax" name="taxRate" defaultValue="18" className={textField}/></div>
          <div><label className={fieldLabel} htmlFor="service-status">Availability</label><select id="service-status" name="status" className={textField}><option>Active</option><option>Inactive</option><option>Draft</option></select></div>
          <div className="sm:col-span-2"><label className={fieldLabel} htmlFor="service-description">Customer-facing description <span className="text-[#c35d51]">*</span></label><textarea required id="service-description" name="description" rows={3} placeholder="Explain what the service covers and who it is for." className="w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></div>
          <div><label className={fieldLabel} htmlFor="service-coverage">Eligible equipment or areas <span className="font-normal text-muted">(one per line)</span></label><textarea id="service-coverage" name="coverage" rows={3} placeholder={"Split AC units\nWindow AC units"} className="w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></div>
          <div><label className={fieldLabel} htmlFor="service-includes">What's included <span className="font-normal text-muted">(one per line)</span></label><textarea id="service-includes" name="includes" rows={3} placeholder={"Inspection and diagnosis\nBasic cleaning"} className="w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></div>
          <div className="sm:col-span-2"><label className={fieldLabel} htmlFor="service-preparation">Customer preparation notes</label><textarea id="service-preparation" name="preparation" rows={2} placeholder="Let customers know how to prepare for this appointment." className="w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/></div>
        </div>
        <div className="flex justify-end gap-2 border-t border-border pt-4"><Button variant="secondary" onClick={() => { setShowServiceForm(false); setNewCategorySelected(false); }}>Cancel</Button><Button type="submit"><Icon name="plus" size={16}/>Save service</Button></div>
      </form>
    </Dialog>
  </>;
}

import { useState, type FormEvent } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Avatar, Button, Dialog, Icon, MetricCard, Panel, StatusBadge } from "../../../shared/components/ui";
import { useServiceCatalog } from "../context/ServiceCatalogContext";
import { formatCurrency, formatDuration } from "../../../shared/utils/formatters";
import type { ServiceStatus } from "../../../services/serviceCatalog";

const inputClass = "h-10 w-full rounded-lg border border-border bg-white px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/10";
const labelClass = "mb-1.5 block text-xs font-semibold text-[#30443b]";

export default function ServiceDetailsPage() {
  const { serviceId } = useParams();
  const { services, categories, updateService } = useServiceCatalog();
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [notice, setNotice] = useState("");
  const service = services.find((item) => item.id === serviceId);
  if (!service) return <Navigate to="/services" replace/>;
  const relatedServices = services.filter((item) => item.category === service.category && item.id !== service.id);

  const saveService = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    updateService(service.id, {
      name: String(data.get("name")).trim(),
      category: String(data.get("category")),
      serviceType: String(data.get("serviceType")),
      description: String(data.get("description")).trim(),
      startingPrice: Number(data.get("startingPrice")),
      durationMinutes: Number(data.get("durationMinutes")),
      taxRate: Number(data.get("taxRate")),
      status: String(data.get("status")) as ServiceStatus,
      coverage: String(data.get("coverage")).split("\n").map((item) => item.trim()).filter(Boolean),
      includes: String(data.get("includes")).split("\n").map((item) => item.trim()).filter(Boolean),
      preparation: String(data.get("preparation")).trim() || "No special preparation required.",
    });
    setShowEditDialog(false);
    setNotice("Service details updated.");
    window.setTimeout(() => setNotice(""), 4000);
  };

  const toggleAvailability = () => {
    const nextStatus: ServiceStatus = service.status === "Active" ? "Inactive" : "Active";
    updateService(service.id, { status: nextStatus });
    setNotice(`${service.name} is now ${nextStatus.toLowerCase()}.`);
    window.setTimeout(() => setNotice(""), 4000);
  };

  return <>
    <div className="mb-5"><Link to="/services" className="inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-brand"><Icon name="chevron" size={15} className="rotate-180"/>Service catalog</Link></div>
    <Panel className="mb-5 p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start"><div className="flex items-start gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><Icon name="wrench" size={22}/></span><div><div className="mb-2 flex flex-wrap items-center gap-2"><span className="text-[10px] font-bold uppercase tracking-[0.1em] text-brand">{service.category}</span><StatusBadge value={service.status}/></div><h1 className="font-heading text-xl font-bold tracking-[-0.04em] text-ink sm:text-2xl">{service.name}</h1><p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{service.description}</p><p className="mt-3 text-[10px] font-medium text-muted">Service code <span className="text-[#66746d]">{service.code}</span></p></div></div><div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => setShowEditDialog(true)}><Icon name="settings" size={15}/>Edit service</Button><Button variant="secondary" onClick={toggleAvailability}><Icon name={service.status === "Active" ? "close" : "check"} size={15}/>{service.status === "Active" ? "Deactivate" : "Activate"}</Button><Link to="/bookings" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"><Icon name="calendar" size={16}/>View bookings</Link></div></div>
    </Panel>

    {notice && <div role="status" className="mb-5 flex items-center gap-2 rounded-lg bg-[#eaf5ee] px-3 py-2.5 text-xs font-medium text-[#28764d]"><Icon name="check" size={15}/>{notice}</div>}

    <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Starting price" value={formatCurrency(service.startingPrice)} change="Before applicable tax" tone="green" icon="wallet"/>
      <MetricCard label="Estimated duration" value={formatDuration(service.durationMinutes)} change="Per service visit" tone="blue" icon="clock"/>
      <MetricCard label="Bookings completed" value={service.bookings.toLocaleString("en-IN")} change="All-time catalog bookings" tone="amber" icon="calendar"/>
      <MetricCard label="Service type" value={service.serviceType} change={`${service.taxRate}% tax rate`} tone="green" icon="wrench"/>
    </div>

    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)]">
      <div className="space-y-5">
        <Panel className="p-5 sm:p-6"><h2 className="text-sm font-bold text-ink">Service description</h2><p className="mt-3 text-sm leading-7 text-[#66746d]">{service.description}</p><div className="mt-5 border-t border-border pt-5"><h3 className="text-xs font-semibold text-ink">Eligible equipment or areas</h3><div className="mt-3 flex flex-wrap gap-2">{service.coverage.length ? service.coverage.map((item) => <span key={item} className="rounded-full bg-[#f1f5f2] px-3 py-1.5 text-xs font-medium text-[#506157]">{item}</span>) : <span className="text-xs text-muted">No coverage details added.</span>}</div></div></Panel>

        <Panel className="overflow-hidden"><div className="border-b border-border p-5 sm:px-6"><h2 className="text-sm font-bold text-ink">What's included</h2><p className="mt-1 text-xs text-muted">Work customers can expect during this service.</p></div><div className="grid gap-x-8 gap-y-3 p-5 sm:grid-cols-2 sm:p-6">{service.includes.length ? service.includes.map((item) => <div key={item} className="flex items-start gap-2.5 text-xs leading-relaxed text-[#526159]"><span className="mt-px grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#eaf5ee] text-[#28764d]"><Icon name="check" size={11}/></span>{item}</div>) : <p className="text-xs text-muted">No inclusions have been added.</p>}</div></Panel>

        <Panel className="p-5 sm:p-6"><div className="flex items-center gap-2"><Icon name="message" size={17} className="text-brand"/><h2 className="text-sm font-bold text-ink">Customer preparation</h2></div><p className="mt-3 text-sm leading-relaxed text-[#66746d]">{service.preparation}</p></Panel>
      </div>

      <div className="space-y-5">
        <Panel className="p-5 sm:p-6"><h2 className="text-sm font-bold text-ink">Service setup</h2><div className="mt-4 divide-y divide-[#edf0ed]">{[["Category", service.category], ["Service type", service.serviceType], ["Service code", service.code], ["Estimated duration", formatDuration(service.durationMinutes)], ["Starting price", formatCurrency(service.startingPrice)], ["Tax rate", `${service.taxRate}%`], ["Availability", service.status]].map(([label, value]) => <div key={label} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"><span className="text-xs text-muted">{label}</span><span className="text-right text-xs font-semibold text-ink">{label === "Availability" ? <StatusBadge value={value}/> : value}</span></div>)}</div><p className="mt-4 rounded-lg bg-[#fafbf9] p-3 text-[10px] leading-relaxed text-muted">The displayed starting price may change based on the equipment condition, parts, or additional work approved by the customer.</p></Panel>
        {relatedServices.length > 0 && <Panel className="overflow-hidden"><div className="border-b border-border p-5"><h2 className="text-sm font-bold text-ink">More in {service.category}</h2></div><div className="divide-y divide-[#edf0ed]">{relatedServices.map((item) => <Link key={item.id} to={`/services/${item.id}`} className="flex items-center gap-3 p-4 transition hover:bg-[#fafbf9]"><Avatar initials={item.category.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")} size="sm"/><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-ink">{item.name}</span><span className="mt-1 block text-[10px] text-muted">From {formatCurrency(item.startingPrice)} · {formatDuration(item.durationMinutes)}</span></span><Icon name="chevron" size={16} className="text-muted"/></Link>)}</div></Panel>}
      </div>
    </div>
    <Dialog open={showEditDialog} title="Edit service" description="Update the catalog details, pricing, and availability for this service." onClose={() => setShowEditDialog(false)} className="max-w-3xl">
      <form onSubmit={saveService} className="space-y-4"><div className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2"><span className={labelClass}>Service name <span className="text-[#c35d51]">*</span></span><input required name="name" defaultValue={service.name} className={inputClass}/></label>
        <label><span className={labelClass}>Category</span><select name="category" defaultValue={service.category} className={inputClass}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
        <label><span className={labelClass}>Service type</span><select name="serviceType" defaultValue={service.serviceType} className={inputClass}>{["Maintenance", "Repair", "Installation", "Cleaning", "Inspection"].map((type) => <option key={type}>{type}</option>)}</select></label>
        <label><span className={labelClass}>Starting price (₹)</span><input required min="0" step="1" type="number" name="startingPrice" defaultValue={service.startingPrice} className={inputClass}/></label>
        <label><span className={labelClass}>Duration (minutes)</span><input required min="15" step="15" type="number" name="durationMinutes" defaultValue={service.durationMinutes} className={inputClass}/></label>
        <label><span className={labelClass}>Tax rate (%)</span><input required min="0" max="100" step="0.1" type="number" name="taxRate" defaultValue={service.taxRate} className={inputClass}/></label>
        <label><span className={labelClass}>Availability</span><select name="status" defaultValue={service.status} className={inputClass}><option>Active</option><option>Inactive</option><option>Draft</option></select></label>
        <label className="sm:col-span-2"><span className={labelClass}>Customer-facing description</span><textarea required name="description" rows={3} defaultValue={service.description} className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
        <label><span className={labelClass}>Coverage <span className="font-normal text-muted">(one per line)</span></span><textarea name="coverage" rows={4} defaultValue={service.coverage.join("\n")} className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
        <label><span className={labelClass}>Included work <span className="font-normal text-muted">(one per line)</span></span><textarea name="includes" rows={4} defaultValue={service.includes.join("\n")} className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
        <label className="sm:col-span-2"><span className={labelClass}>Customer preparation notes</span><textarea name="preparation" rows={2} defaultValue={service.preparation} className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"/></label>
      </div><div className="flex justify-end gap-2 border-t border-border pt-4"><Button variant="secondary" onClick={() => setShowEditDialog(false)}>Cancel</Button><Button type="submit"><Icon name="check" size={15}/>Save changes</Button></div></form>
    </Dialog>
  </>;
}

import { useMemo, useState, type FormEvent } from "react";
import type { AdminModule } from "../../../services/adminData";
import { Button, DataTable, Icon, MetricCard, PageHeader, Panel } from "../../../shared/components/ui";

export default function ManagementPage({ module }: { module: AdminModule }) {
  const [rows, setRows] = useState(module.rows);
  const [query, setQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [notice, setNotice] = useState("");
  const visibleRows = useMemo(() => rows.filter((row) => Object.values(row).some((value) => value.toLowerCase().includes(query.toLowerCase()))), [query, rows]);
  const onAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    if (!name) return;
    const nextRow = Object.fromEntries(module.columns.map((column, index) => [column, index === 0 ? name : index === module.columns.length - 1 ? "New" : "—"]));
    setRows((current) => [nextRow, ...current]);
    setShowAddForm(false);
    setNotice(`${name} added to ${module.label.toLowerCase()}.`);
    window.setTimeout(() => setNotice(""), 3500);
  };

  return <>
    <PageHeader title={module.label} description={module.description} action={module.action} onAction={() => setShowAddForm(true)} />
    <div className="mb-5 grid gap-4 sm:grid-cols-3">{module.stats.map((stat, index) => <MetricCard key={stat.label} {...stat} icon={([module.icon, "chart", "clock"] as const)[index]} />)}</div>
    <Panel className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-6">
        <div><h2 className="text-sm font-bold text-ink">All {module.label.toLowerCase()}</h2><p className="mt-1 text-xs text-muted">Showing {visibleRows.length} of {rows.length} records</p></div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <label className="relative min-w-0 flex-1 sm:w-64"><Icon name="search" size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa59e]"/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${module.label.toLowerCase()}...`} className="h-9 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-xs outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10" /></label>
          <Button variant="secondary" className="!h-9 !px-3" onClick={() => setQuery("")}><Icon name="filter" size={16}/><span className="hidden sm:inline">Filter</span></Button>
        </div>
      </div>
      {notice && <div className="mx-5 mb-4 flex items-center gap-2 rounded-lg bg-[#eaf5ee] px-3 py-2 text-xs font-medium text-[#28764d] sm:mx-6"><Icon name="check" size={15}/>{notice}</div>}
      <DataTable columns={module.columns} rows={visibleRows} emptyMessage={query ? "No records match your search." : "No records have been added yet."} />
      <div className="flex items-center justify-between border-t border-border px-5 py-3.5 sm:px-6"><span className="text-xs text-muted">Page 1 of 1 · {visibleRows.length} results</span><div className="flex gap-2"><Button variant="secondary" className="!h-8 !px-3 text-xs" onClick={() => setQuery("")}>Previous</Button><Button variant="secondary" className="!h-8 !px-3 text-xs" onClick={() => setQuery("")}>Next</Button></div></div>
    </Panel>

    {showAddForm && <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowAddForm(false); }}><section role="dialog" aria-modal="true" aria-labelledby="add-record-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><div className="mb-5 flex items-start justify-between"><div><h2 id="add-record-title" className="font-heading text-lg font-bold text-ink">{module.action}</h2><p className="mt-1 text-sm text-muted">Add a record to your {module.label.toLowerCase()}.</p></div><button className="rounded-lg p-1 text-muted hover:bg-page" aria-label="Close" onClick={() => setShowAddForm(false)}><Icon name="close" size={19}/></button></div><form onSubmit={onAdd}><label htmlFor="new-record-name" className="mb-2 block text-sm font-semibold text-ink">{module.columns[0]}</label><input autoFocus id="new-record-name" name="name" required placeholder={`Enter ${module.columns[0].toLowerCase()}`} className="h-11 w-full rounded-lg border border-border px-3 text-sm outline-none placeholder:text-[#a0aaa4] focus:border-brand focus:ring-2 focus:ring-brand/10"/><div className="mt-6 flex justify-end gap-2"><Button variant="secondary" onClick={() => setShowAddForm(false)}>Cancel</Button><Button type="submit"><Icon name="plus" size={16}/>Add record</Button></div></form></section></div>}
  </>;
}

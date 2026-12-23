import { useEffect, type ReactNode } from "react";

export type IconName = "grid" | "users" | "leads" | "wrench" | "calendar" | "briefcase" | "star" | "wallet" | "chart" | "settings" | "message" | "search" | "bell" | "plus" | "chevron" | "arrow" | "more" | "clock" | "menu" | "filter" | "download" | "sparkle" | "check" | "close";

const iconContent: Record<IconName, ReactNode> = {
  grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></>,
  users: <><path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20"/><circle cx="9.5" cy="7" r="4"/><path d="M21 20v-1.5a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
  leads: <><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/><path d="M16 6h4v4"/></>,
  wrench: <><path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 12l-3-3 3.7-2.7Z"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
  briefcase: <><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2"/></>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>,
  wallet: <><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18M16 14h2"/></>,
  chart: <><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 1 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 1 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V4a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 1 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2.9Z"/></>,
  message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  chevron: <path d="m9 18 6-6-6-6"/>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
  filter: <><path d="M4 7h16M7 12h10M10 17h4"/></>,
  download: <><path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/></>,
  sparkle: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
};

export function Icon({ name, size = 20, className = "" }: { name: IconName; size?: number; className?: string }) {
  return <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{iconContent[name]}</svg>;
}

export function Button({ children, onClick, variant = "primary", className = "", type = "button", disabled = false }: { children: ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "ghost"; className?: string; type?: "button" | "submit"; disabled?: boolean }) {
  const styles = variant === "primary" ? "bg-brand text-white shadow-sm hover:bg-brand-dark" : variant === "secondary" ? "border border-border bg-white text-ink hover:bg-page" : "text-muted hover:bg-page hover:text-ink";
  return <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-60 ${styles} ${className}`}>{children}</button>;
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-border bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)] ${className}`}>{children}</section>;
}

export function Dialog({ open, title, description, onClose, children, className = "" }: { open: boolean; title: string; description?: string; onClose: () => void; children: ReactNode; className?: string }) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, open]);

  if (!open) return null;
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="shared-dialog-title" aria-describedby={description ? "shared-dialog-description" : undefined} className={`max-h-[min(90vh,850px)] w-full overflow-y-auto rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-6 ${className}`}>
      <div className="mb-5 flex items-start justify-between gap-4"><div><h2 id="shared-dialog-title" className="font-heading text-lg font-bold text-ink">{title}</h2>{description && <p id="shared-dialog-description" className="mt-1 text-sm text-muted">{description}</p>}</div><button className="rounded-lg p-1.5 text-muted transition hover:bg-page hover:text-ink" aria-label="Close dialog" onClick={onClose}><Icon name="close" size={19}/></button></div>
      {children}
    </section>
  </div>;
}

export function PageHeader({ title, description, action, onAction }: { title: string; description: string; action?: string; onAction?: () => void }) {
  return <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><h1 className="font-heading text-2xl font-bold tracking-[-0.04em] text-ink">{title}</h1><p className="mt-1.5 text-sm text-muted">{description}</p></div>{action && <Button onClick={onAction}><Icon name="plus" size={17} />{action}</Button>}</div>;
}

const statusStyles: Record<string, string> = {
  active: "bg-[#eaf5ee] text-[#24764c]", new: "bg-[#edf5ff] text-[#3975bd]", pending: "bg-[#fff5e7] text-[#ab6a12]", requested: "bg-[#edf5ff] text-[#3975bd]", confirmed: "bg-[#eaf5ee] text-[#24764c]", assigned: "bg-[#f0edff] text-[#6b56b4]", completed: "bg-[#eaf5ee] text-[#24764c]", reopened: "bg-[#fff5e7] text-[#ab6a12]", "in progress": "bg-[#edf5ff] text-[#3975bd]", scheduled: "bg-[#f0edff] text-[#6b56b4]", rescheduled: "bg-[#fff5e7] text-[#ab6a12]", unassigned: "bg-[#fff0ee] text-[#bf564b]", urgent: "bg-[#fff0ee] text-[#bf564b]", high: "bg-[#fff5e7] text-[#ab6a12]", normal: "bg-[#f1f3f2] text-[#66746d]", "in review": "bg-[#fff5e7] text-[#ab6a12]", open: "bg-[#edf5ff] text-[#3975bd]", resolved: "bg-[#eaf5ee] text-[#24764c]", paid: "bg-[#eaf5ee] text-[#24764c]", unpaid: "bg-[#fff0ee] text-[#bf564b]", "partially paid": "bg-[#fff5e7] text-[#ab6a12]", refunded: "bg-[#f1f3f2] text-[#66746d]", overdue: "bg-[#fff0ee] text-[#bf564b]", draft: "bg-[#f1f3f2] text-[#66746d]", "needs reply": "bg-[#fff5e7] text-[#ab6a12]", "on leave": "bg-[#fff5e7] text-[#ab6a12]", "on a job": "bg-[#edf5ff] text-[#3975bd]", quotation: "bg-[#f0edff] text-[#6b56b4]", qualified: "bg-[#eaf5ee] text-[#24764c]", contacted: "bg-[#edf5ff] text-[#3975bd]", converted: "bg-[#eaf5ee] text-[#24764c]", lost: "bg-[#fff0ee] text-[#bf564b]", "follow-up": "bg-[#fff5e7] text-[#ab6a12]", "awaiting response": "bg-[#fff5e7] text-[#ab6a12]", replied: "bg-[#eaf5ee] text-[#24764c]", csv: "bg-[#eaf5ee] text-[#24764c]", pdf: "bg-[#fff0ee] text-[#bf564b]", verified: "bg-[#eaf5ee] text-[#24764c]", "expiring soon": "bg-[#fff5e7] text-[#ab6a12]", expired: "bg-[#fff0ee] text-[#bf564b]", present: "bg-[#eaf5ee] text-[#24764c]", late: "bg-[#fff5e7] text-[#ab6a12]", leave: "bg-[#f1f3f2] text-[#66746d]", cancelled: "bg-[#fff0ee] text-[#bf564b]",
};

export function StatusBadge({ value }: { value: string }) {
  const style = statusStyles[value.toLowerCase()] ?? "bg-[#f1f3f2] text-[#66746d]";
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${style}`}>{value}</span>;
}

export function MetricCard({ label, value, change, tone, icon }: { label: string; value: string; change: string; tone: "green" | "amber" | "red" | "blue"; icon: IconName }) {
  const tint = { green: "bg-[#eaf5ee] text-[#28764d]", amber: "bg-[#fff5e7] text-[#b87822]", red: "bg-[#fff0ee] text-[#c35d51]", blue: "bg-[#edf5ff] text-[#4a7ec0]" }[tone];
  const positive = change.startsWith("+") || change.startsWith("−");
  return <Panel className="p-5"><div className="flex items-start justify-between"><span className="text-sm font-medium text-muted">{label}</span><span className={`grid h-9 w-9 place-items-center rounded-lg ${tint}`}><Icon name={icon} size={18} /></span></div><div className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1"><strong className="font-heading text-[1.7rem] font-bold tracking-[-0.05em] text-ink">{value}</strong><span className={`text-xs font-semibold ${positive ? "text-[#2c8a57]" : tone === "amber" || tone === "red" ? "text-[#ab6a12]" : "text-muted"}`}>{change}</span></div></Panel>;
}

export function DataTable({ columns, rows, emptyMessage = "No records found." }: { columns: string[]; rows: Record<string, string>[]; emptyMessage?: string }) {
  return <div className="overflow-x-auto"><table className="w-full min-w-[720px] border-collapse text-left"><thead><tr className="border-y border-border bg-[#fafbf9]">{columns.map((column) => <th key={column} className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.07em] text-muted">{column}</th>)}</tr></thead><tbody>{rows.length ? rows.map((row, index) => <tr key={`${row[columns[0]]}-${index}`} className="border-b border-[#edf0ed] last:border-0 hover:bg-[#fbfcfb]">{columns.map((column, columnIndex) => <td key={column} className={`px-5 py-4 text-sm ${columnIndex === 0 ? "font-semibold text-ink" : "text-[#69776f]"}`}>{columnIndex === columns.length - 1 ? <StatusBadge value={row[column] ?? ""} /> : row[column]}</td>)}</tr>) : <tr><td colSpan={columns.length} className="px-5 py-12 text-center text-sm text-muted">{emptyMessage}</td></tr>}</tbody></table></div>;
}

export function Avatar({ initials, tone = "green", size = "md" }: { initials: string; tone?: "green" | "blue" | "amber" | "rose"; size?: "sm" | "md" }) {
  const color = { green: "bg-[#e4f1e8] text-[#286c49]", blue: "bg-[#e8f0fb] text-[#406da6]", amber: "bg-[#fbf0df] text-[#9c6b25]", rose: "bg-[#f8e9e7] text-[#a95b53]" }[tone];
  return <span className={`grid shrink-0 place-items-center rounded-full font-semibold ${size === "sm" ? "h-8 w-8 text-[10px]" : "h-10 w-10 text-xs"} ${color}`}>{initials}</span>;
}

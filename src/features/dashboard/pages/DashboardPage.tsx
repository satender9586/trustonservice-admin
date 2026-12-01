import { useState } from "react";
import { Avatar, Button, Icon, MetricCard, PageHeader, Panel, StatusBadge } from "../../../shared/components/ui";

const metrics = [
  { label: "Total revenue", value: "₹8,42,500", change: "+14.8% vs last month", tone: "green" as const, icon: "wallet" as const },
  { label: "Active bookings", value: "248", change: "+12.5% vs last month", tone: "blue" as const, icon: "calendar" as const },
  { label: "New customers", value: "184", change: "+8.2% vs last month", tone: "amber" as const, icon: "users" as const },
  { label: "Open complaints", value: "14", change: "3 need your attention", tone: "red" as const, icon: "message" as const },
];

const bookings = [
  { id: "BK-2048", customer: "Olivia Rhye", initials: "OR", service: "Deep home cleaning", time: "10:30 AM", status: "Confirmed", tone: "green" as const },
  { id: "BK-2047", customer: "Phoenix Baker", initials: "PB", service: "AC repair & service", time: "11:00 AM", status: "In progress", tone: "blue" as const },
  { id: "BK-2046", customer: "Lana Steiner", initials: "LS", service: "Bathroom plumbing", time: "12:15 PM", status: "Pending", tone: "amber" as const },
  { id: "BK-2045", customer: "Demi Wilkinson", initials: "DW", service: "Pest control", time: "1:30 PM", status: "Confirmed", tone: "rose" as const },
];

const activity = [
  { initials: "AM", name: "Aarav Mehta", text: "assigned a new job to Team Willow", time: "12 min ago", tone: "green" as const },
  { initials: "PS", name: "Priya Shah", text: "completed booking BK-2041", time: "38 min ago", tone: "blue" as const },
  { initials: "RK", name: "Riya Kapoor", text: "received a 5-star customer review", time: "1 hour ago", tone: "amber" as const },
];

function RevenueChart() {
  return <div className="mt-5">
    <div className="mb-2 flex justify-between text-[10px] text-[#a0aaa4]"><span>₹3L</span><span>₹2L</span><span>₹1L</span><span>₹0</span></div>
    <div className="relative h-[205px] border-b border-l border-border bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_50px,#edf0ed_51px)]">
      <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 700 205" preserveAspectRatio="none" role="img" aria-label="Revenue rose steadily from October 1 to October 30">
        <defs><linearGradient id="revenue-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#176b52" stopOpacity=".18"/><stop offset="100%" stopColor="#176b52" stopOpacity="0"/></linearGradient></defs>
        <path d="M0 164 C30 150 40 158 64 143 S100 139 128 148 S162 126 192 134 S224 119 256 127 S288 112 320 119 S352 87 384 102 S416 78 448 91 S480 72 512 82 S544 56 576 67 S608 43 640 51 S676 29 700 35 L700 205 L0 205Z" fill="url(#revenue-fill)" />
        <path d="M0 164 C30 150 40 158 64 143 S100 139 128 148 S162 126 192 134 S224 119 256 127 S288 112 320 119 S352 87 384 102 S416 78 448 91 S480 72 512 82 S544 56 576 67 S608 43 640 51 S676 29 700 35" fill="none" stroke="#176b52" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <circle cx="700" cy="35" r="5" fill="white" stroke="#176b52" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
    <div className="mt-2 flex justify-between text-[10px] text-[#a0aaa4]"><span>Oct 1</span><span>Oct 5</span><span>Oct 10</span><span>Oct 15</span><span>Oct 20</span><span>Oct 25</span><span>Oct 30</span></div>
  </div>;
}

function DashboardPage() {
  const [period, setPeriod] = useState("This month");
  return <>
    <PageHeader title="Good morning, Aarav" description="Here’s what’s happening with your home services today." />
    <div className="mb-5 flex items-center justify-between"><p className="text-sm font-semibold text-ink">Business overview <span className="ml-1 font-normal text-muted">· October 2026</span></p><div className="flex gap-2"><Button variant="secondary" className="hidden sm:inline-flex" onClick={() => setPeriod(period === "This month" ? "Last month" : "This month")}><Icon name="calendar" size={16} />{period}<span className="ml-1 text-muted">⌄</span></Button><Button variant="secondary" className="!px-3"><Icon name="download" size={16} /><span className="hidden sm:inline">Export</span></Button></div></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}</div>

    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)]">
      <Panel className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-sm font-bold text-ink">Revenue overview</h2><p className="mt-1 text-xs text-muted">Track your earnings over time</p></div><div className="flex items-center gap-2 text-xs text-muted"><span className="h-2 w-2 rounded-full bg-brand" /> Revenue</div></div>
        <div className="mt-4 flex items-baseline gap-3"><strong className="font-heading text-2xl font-bold tracking-[-0.04em]">₹8,42,500</strong><span className="rounded-full bg-[#eaf5ee] px-2 py-1 text-[10px] font-semibold text-[#28764d]">↑ 14.8%</span></div>
        <RevenueChart />
      </Panel>

      <Panel className="p-5 sm:p-6">
        <div className="flex items-start justify-between"><div><h2 className="text-sm font-bold text-ink">Service performance</h2><p className="mt-1 text-xs text-muted">Bookings by category</p></div><button className="rounded-md p-1 text-muted hover:bg-page" aria-label="Service performance options"><Icon name="more" size={18} /></button></div>
        <div className="my-5 flex items-center justify-center"><div className="grid h-[154px] w-[154px] place-items-center rounded-full" style={{ background: "conic-gradient(#176b52 0 36%, #71a68d 36% 61%, #b7cfbd 61% 79%, #e1eae2 79% 100%)" }}><div className="grid h-[112px] w-[112px] place-content-center rounded-full bg-white text-center"><strong className="font-heading text-2xl tracking-tight">1,284</strong><span className="text-[10px] text-muted">Total bookings</span></div></div></div>
        <div className="space-y-3">{[{ name: "Cleaning", count: "462", color: "bg-brand", percentage: "36%" }, { name: "Repairs", count: "321", color: "bg-[#71a68d]", percentage: "25%" }, { name: "Plumbing", count: "231", color: "bg-[#b7cfbd]", percentage: "18%" }, { name: "Other services", count: "270", color: "bg-[#e1eae2]", percentage: "21%" }].map((item) => <div key={item.name} className="flex items-center gap-2.5 text-xs"><span className={`h-2 w-2 rounded-full ${item.color}`} /><span className="flex-1 text-[#66746d]">{item.name}</span><span className="w-8 text-right font-semibold text-ink">{item.count}</span><span className="w-8 text-right text-muted">{item.percentage}</span></div>)}</div>
      </Panel>
    </div>

    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)]">
      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:px-6"><div><h2 className="text-sm font-bold text-ink">Upcoming bookings</h2><p className="mt-1 text-xs text-muted">Your next appointments for today</p></div><button className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-dark">View all <Icon name="arrow" size={15} /></button></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left"><thead><tr className="border-y border-border bg-[#fafbf9] text-[10px] font-semibold uppercase tracking-[0.07em] text-muted"><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Service</th><th className="px-5 py-3">Time</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"><span className="sr-only">Actions</span></th></tr></thead><tbody>{bookings.map((booking) => <tr className="border-b border-[#edf0ed] last:border-0" key={booking.id}><td className="px-5 py-3.5"><div className="flex items-center gap-2.5"><Avatar initials={booking.initials} tone={booking.tone} size="sm"/><div><p className="whitespace-nowrap text-xs font-semibold text-ink">{booking.customer}</p><p className="mt-0.5 text-[10px] text-muted">{booking.id}</p></div></div></td><td className="px-5 py-3.5 text-xs text-[#66746d]">{booking.service}</td><td className="px-5 py-3.5 text-xs text-[#66746d]">{booking.time}</td><td className="px-5 py-3.5"><StatusBadge value={booking.status}/></td><td className="px-5 py-3.5 text-right"><button className="text-muted hover:text-ink" aria-label={`Options for ${booking.id}`}><Icon name="more" size={17}/></button></td></tr>)}</tbody></table></div>
        <div className="border-t border-border px-5 py-3 text-center"><button className="text-xs font-semibold text-brand hover:text-brand-dark">View all bookings</button></div>
      </Panel>

      <Panel className="p-5 sm:p-6">
        <div className="flex items-start justify-between"><div><h2 className="text-sm font-bold text-ink">Team activity</h2><p className="mt-1 text-xs text-muted">Latest updates from your team</p></div><button className="rounded-md p-1 text-muted hover:bg-page" aria-label="Team activity options"><Icon name="more" size={18} /></button></div>
        <div className="mt-5 space-y-5">{activity.map((item) => <div key={item.name} className="flex gap-3"><Avatar initials={item.initials} tone={item.tone} size="sm"/><div className="min-w-0 flex-1"><p className="text-xs leading-relaxed text-[#66746d]"><span className="font-semibold text-ink">{item.name}</span> {item.text}</p><span className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-[#9aa59e]"><Icon name="clock" size={12}/>{item.time}</span></div></div>)}</div>
        <button className="mt-5 border-t border-border pt-4 text-xs font-semibold text-brand hover:text-brand-dark">View activity log</button>
      </Panel>
    </div>
  </>;
}

export default DashboardPage;

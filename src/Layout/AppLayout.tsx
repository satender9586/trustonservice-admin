import type { ReactNode } from "react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { BrandMark } from "../features/auth/components/BrandMark";
import { useApp } from "../contexts/AppContext";
import { modules } from "../services/adminData";
import { Avatar, Icon, type IconName } from "../shared/components/ui";
import { useServiceOperations } from "../contexts/ServiceOperationsContext";

const menuGroups = ["Overview", "Workspace", "Business", "Administration"] as const;

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { complaints } = useServiceOperations();
  const openComplaintCount = complaints.filter((complaint) => !["Resolved", "Closed"].includes(complaint.status)).length;

  return (
    <aside className="flex h-full w-[250px] shrink-0 flex-col border-r border-border bg-white px-3 py-5">
      <div className="mb-8 flex items-center gap-3 px-2">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white">
          <BrandMark />
        </span>
        <div>
          <div className="font-heading text-lg font-extrabold tracking-[-0.07em] text-ink">
            haven<span className="text-brand">.</span>
          </div>
          <div className="-mt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
            Service desk
          </div>
        </div>
      </div>
      <nav
        className="flex-1 space-y-6 overflow-y-auto"
        aria-label="Main navigation"
      >
        {menuGroups.map((group) => {
          return <div key={group}>
            <p className="mb-2 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#a0aaa4]">{group}</p>
            <div className="space-y-1">
              {modules.filter((item) => item.group === group).map((item) => <NavLink key={item.key} end={item.key === "dashboard"} to={`/${item.key}`} onClick={onNavigate} className={({ isActive }) => `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition ${isActive ? "bg-brand-soft text-brand" : "text-[#69776f] hover:bg-page hover:text-ink"}`}>
                <Icon name={item.icon as IconName} size={18}/><span className="flex-1">{item.label}</span>
                {item.key === "complaints" && openComplaintCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#fff0ee] px-1 text-[10px] font-bold text-[#bf564b]">{openComplaintCount}</span>}
              </NavLink>)}
            </div>
          </div>;
        })}
      </nav>
      <div className="mt-5 rounded-xl bg-[#f7f9f7] p-3">
        <div className="flex items-center gap-2.5">
          <Avatar initials="AM" size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink">
              Aarav Mehta
            </p>
            <p className="truncate text-[10px] text-muted">Administrator</p>
          </div>
          <button aria-label="Profile options" className="text-muted">
            <Icon name="more" size={17} />
          </button>
        </div>
      </div>
    </aside>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const { mobileNavOpen, setMobileNavOpen } = useApp();
  const [searchOpen, setSearchOpen] = useState(false);
  return (
    <div className="min-h-screen bg-page text-ink">
      <div className="fixed inset-y-0 left-0 z-20 hidden lg:block">
        <Sidebar />
      </div>
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-ink/30"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="absolute inset-y-0 left-0">
            <Sidebar onNavigate={() => setMobileNavOpen(false)} />
          </div>
        </div>
      )}
      <div className="min-h-screen lg:pl-[250px]">
        <header className="sticky top-0 z-10 flex h-[68px] items-center justify-between border-b border-border bg-white/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button
              className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-page lg:hidden"
              aria-label="Open navigation"
              onClick={() => setMobileNavOpen(true)}
            >
              <Icon name="menu" />
            </button>
            <div className="hidden items-center gap-2 text-xs text-muted sm:flex">
              <span>Workspace</span>
              <Icon name="chevron" size={13} className="rotate-0" />
              <span className="font-semibold text-ink">Admin</span>
            </div>
            <div className="sm:hidden font-heading text-base font-bold">
              Admin workspace
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            {searchOpen && (
              <input
                autoFocus
                placeholder="Search anything..."
                className="hidden h-9 w-48 rounded-lg border border-border px-3 text-xs outline-none focus:border-brand sm:block"
              />
            )}
            <button
              className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-page hover:text-ink"
              aria-label="Search"
              onClick={() => setSearchOpen(!searchOpen)}
            >
              <Icon name="search" size={19} />
            </button>
            <button
              className="relative grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-page hover:text-ink"
              aria-label="Notifications"
            >
              <Icon name="bell" size={19} />
              <span className="absolute right-[7px] top-[6px] h-2 w-2 rounded-full border-2 border-white bg-[#e1775e]" />
            </button>
            <div className="ml-1 border-l border-border pl-3">
              <Avatar initials="AM" size="sm" />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1480px] p-4 sm:p-7">{children}</main>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/app/dashboard/actions";

type NavLink = { href: string; label: string; shortLabel: string; icon: "dashboard" | "entry" | "blocks" | "types" | "workers" | "rates" | "expenses" | "weather" | "assistant" };

const ownerLinks: NavLink[] = [
  { href: "/dashboard", label: "Dashboard", shortLabel: "Home", icon: "dashboard" },
  { href: "/daily-entry", label: "Daily entry", shortLabel: "Entry", icon: "entry" },
  { href: "/blocks", label: "Blocks", shortLabel: "Blocks", icon: "blocks" },
  { href: "/work-types", label: "Work types", shortLabel: "Types", icon: "types" },
  { href: "/workers", label: "Workers", shortLabel: "Workers", icon: "workers" },
  { href: "/rates", label: "Rates", shortLabel: "Rates", icon: "rates" },
  { href: "/expenses", label: "Expenses", shortLabel: "Expenses", icon: "expenses" },
  { href: "/weather", label: "Weather", shortLabel: "Weather", icon: "weather" },
  { href: "/assistant", label: "AI assistant", shortLabel: "AI", icon: "assistant" },
];

function NavIcon({ name }: { name: NavLink["icon"] }) {
  const paths: Record<NavLink["icon"], React.ReactNode> = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    entry: <><path d="M7 3h10l4 4v14H3V3h4Z" /><path d="M7 3v5h10V3M7 13h10M7 17h7" /></>,
    blocks: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    types: <><path d="M4 4h16v16H4z" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
    workers: <><circle cx="9" cy="8" r="3" /><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5c3 0 5 2 5 5M16 14c3 0 5 2 5 6" /></>,
    rates: <><path d="M4 7h16M4 17h16M7 4v16M17 4v16" /></>,
    expenses: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h4" /></>,
    weather: <><path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11-2 5 5 0 0 0 1 10Z" /></>,
    assistant: <><path d="M5 4h14v12H9l-4 4V4Z" /><path d="M8 8h8M8 12h5" /></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">{paths[name]}</svg>;
}

export function RoleNav({ role }: { role: "owner" | "supervisor" }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const links = role === "owner" ? ownerLinks : ownerLinks.filter((link) => link.href === "/daily-entry");
  const primaryMobileLinks = role === "owner" ? links.slice(0, 4) : links;
  const moreLinks = role === "owner" ? links.slice(4) : [];

  return (
    <>
      <aside className="app-dock hidden lg:flex">
        <Link href={role === "owner" ? "/dashboard" : "/daily-entry"} className="app-dock-brand" aria-label="Coffee Estate Manager home">CE</Link>
        <nav className="flex flex-1 flex-col gap-2" aria-label="Main navigation">
          {links.map((link) => (
            <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} className="app-dock-link" title={link.label}>
              <NavIcon name={link.icon} />
              <span>{link.label}</span>
            </Link>
          ))}
        </nav>
        <form action={signOut}><button className="app-dock-link app-dock-logout" type="submit"><span aria-hidden="true">↗</span><span>Logout</span></button></form>
      </aside>

      <nav className="app-bottom-bar lg:hidden" aria-label="Main navigation">
        {primaryMobileLinks.map((link) => (
          <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} className="app-bottom-link">
            <NavIcon name={link.icon} /><span>{link.shortLabel}</span>
          </Link>
        ))}
        {moreLinks.length > 0 && <button type="button" className="app-bottom-link" aria-expanded={moreOpen} onClick={() => setMoreOpen((value) => !value)}><span aria-hidden="true" className="text-xl">•••</span><span>More</span></button>}
      </nav>

      {moreOpen && (
        <div className="app-more-panel lg:hidden">
          <div className="mb-3 flex items-center justify-between"><p className="font-bold">More</p><button type="button" onClick={() => setMoreOpen(false)} aria-label="Close menu" className="min-h-12 min-w-12">×</button></div>
          <div className="grid grid-cols-2 gap-2">
            {moreLinks.map((link) => <Link key={link.href} href={link.href} onClick={() => setMoreOpen(false)} className="app-more-link"><NavIcon name={link.icon} /><span>{link.label}</span></Link>)}
            <form action={signOut}><button className="app-more-link" type="submit"><span aria-hidden="true">↗</span><span>Logout</span></button></form>
          </div>
        </div>
      )}
    </>
  );
}

import Link from "next/link";
import { BackButton } from "./ui/back-button";

const ownerLinks = [
  ["/dashboard", "Dashboard"],
  ["/daily-entry", "Daily entry"],
  ["/blocks", "Blocks"],
  ["/work-types", "Work types"],
  ["/workers", "Workers"],
  ["/rates", "Rates"],
  ["/expenses", "Expenses"],
  ["/weather", "Weather"],
  ["/assistant", "AI assistant"],
];

export function RoleNav({ role }: { role: "owner" | "supervisor" }) {
  const links = role === "owner" ? ownerLinks : [["/daily-entry", "Daily entry"]];
  return (
    <header className="border-b border-border bg-card">
      <div className="flex items-center gap-2 px-3 pt-3">
        <BackButton />
      </div>
      <nav className="no-scrollbar flex gap-2 overflow-x-auto p-3" aria-label="Main navigation">
        {links.map(([href, label]) => (
          <Link key={href} href={href} className="min-h-12 shrink-0 rounded-[var(--radius-button)] px-4 py-3 text-sm font-bold hover:bg-muted">
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

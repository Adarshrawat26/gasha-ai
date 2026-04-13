"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Project Overview" },
  { href: "/architecture", label: "Architecture" },
  { href: "/execution-plan", label: "Execution Plan" },
  { href: "/infra-deployment", label: "Infra & Deployment" },
  { href: "/tradeoffs", label: "Tradeoffs" },
  { href: "/settings", label: "Settings" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-14 bottom-0 z-30 w-56 border-r border-border/50 bg-surface/80 overflow-y-auto">
      <nav className="flex flex-col gap-0.5 p-4">
        {navItems.map((item) => {
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-surface-elevated text-accent"
                  : "text-muted hover:bg-surface-elevated hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

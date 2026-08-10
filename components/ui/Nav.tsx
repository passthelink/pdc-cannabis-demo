"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/production", label: "Production / PAR" },
  { href: "/retail", label: "Retail Velocity" },
  { href: "/wholesale", label: "Wholesale CRM" },
  { href: "/traceability", label: "Traceability" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <header className="border-b border-hairline bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-semibold tracking-tight">Paul Ducey Consulting</span>
          <span className="text-sm text-ink-muted">Cannabis Co.</span>
        </Link>
        <nav className="flex gap-1">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  active ? "bg-ink text-page" : "text-ink-secondary hover:bg-page"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@omnipost/ui";

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/users", label: "Users" },
  { href: "/publish-health", label: "Publish Health" },
  { href: "/templates", label: "Templates CMS" },
  { href: "/feature-flags", label: "Feature Flags" },
  { href: "/audit", label: "Audit Log" },
] as const;

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1" aria-label="Admin">
      {NAV.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-[var(--radius-md)] px-3 py-2 text-sm transition-colors",
              active
                ? "bg-[var(--color-subtle)] font-medium text-[var(--color-fg)]"
                : "text-[var(--color-fg-secondary)] hover:bg-[var(--color-subtle)] hover:text-[var(--color-fg)]",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

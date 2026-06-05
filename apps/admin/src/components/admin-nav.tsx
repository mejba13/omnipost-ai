"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ICONS, type NavIconName } from "@/components/ui";

const NAV: { href: string; label: string; icon: NavIconName }[] = [
  { href: "/", label: "Overview", icon: "gauge" },
  { href: "/users", label: "Users", icon: "users" },
  { href: "/publish-health", label: "Publish Health", icon: "activity" },
  { href: "/templates", label: "Templates", icon: "layers" },
  { href: "/feature-flags", label: "Feature Flags", icon: "flag" },
  { href: "/audit", label: "Audit Log", icon: "scroll" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1" aria-label="Admin">
      {NAV.map((item) => {
        const active = pathname === item.href;
        const Icon = NAV_ICONS[item.icon];
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className="nav-link"
          >
            <Icon className="nav-icon size-[18px]" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

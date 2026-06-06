import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { NAV } from "./nav";

const FOOT_LINKS = [
  { label: "API Docs", href: "https://omnipost.io/api-docs" },
  { label: "Support", href: "https://omnipost.io" },
  { label: "Status", href: "https://omnipost.io" },
];

/** Persistent left navigation. On mobile it slides in as a drawer (`open`). */
export function Sidebar({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const pathname = usePathname();

  return (
    <aside className="ds-sidebar" data-open={open} aria-label="Primary">
      <Link href="/" className="ds-brand" onClick={onNavigate}>
        <Logo size={26} id="sidebar-logo" />
        <span>OMNIPOST</span>
      </Link>

      <nav className="ds-nav-section" aria-label="Dashboard">
        <p className="ds-nav-label">Workspace</p>
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className="ds-nav-item"
            >
              <Icon aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="ds-sidebar-foot">
        {FOOT_LINKS.map((l) => (
          <a key={l.label} href={l.href} className="ds-foot-link">
            {l.label}
          </a>
        ))}
        <p className="px-2.5 pt-2 font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)]">
          my.omnipost.io
        </p>
      </div>
    </aside>
  );
}

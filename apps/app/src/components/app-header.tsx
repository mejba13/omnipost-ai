"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc";
import { signOut } from "@/lib/auth-client";

const NAV = [
  { href: "/", label: "Agent" },
  { href: "/calendar", label: "Calendar" },
  { href: "/repurpose", label: "Repurpose" },
  { href: "/templates", label: "Templates" },
  { href: "/accounts", label: "Accounts" },
  { href: "/billing", label: "Billing" },
  { href: "/api-keys", label: "API" },
  { href: "/settings", label: "Settings" },
] as const;

function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="hdr-logo" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff2d87" />
          <stop offset="1" stopColor="#c13cff" />
        </linearGradient>
      </defs>
      <g stroke="url(#hdr-logo)" strokeWidth="1.3" opacity="0.4">
        <line x1="16" y1="16" x2="16" y2="5" />
        <line x1="16" y1="16" x2="6.5" y2="21.5" />
        <line x1="16" y1="16" x2="25.5" y2="21.5" />
      </g>
      <circle cx="16" cy="16" r="11" stroke="url(#hdr-logo)" strokeWidth="2.4" />
      <circle cx="16" cy="5" r="2.5" fill="url(#hdr-logo)" />
      <circle cx="6.5" cy="21.5" r="2.5" fill="url(#hdr-logo)" />
      <circle cx="25.5" cy="21.5" r="2.5" fill="url(#hdr-logo)" />
      <circle cx="16" cy="16" r="3.5" fill="url(#hdr-logo)" />
    </svg>
  );
}

function Spark() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="text-[var(--color-brand)]"
    >
      <path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18l-2.2-5.8L3.5 10l6.3-1.7L12 2z" />
    </svg>
  );
}

export function AppHeader({
  user,
}: {
  user: { name?: string | null; email: string; image?: string | null };
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const credits = trpc.credits.balance.useQuery();

  const initials = (user.name?.trim()?.[0] ?? user.email[0] ?? "U").toUpperCase();

  async function doSignOut() {
    setMenuOpen(false);
    await signOut();
    router.push("/sign-in");
  }

  return (
    <header className="app-header">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <Logo />
          <span className="hidden font-mono text-sm font-semibold tracking-[0.18em] text-[var(--color-fg)] sm:inline">
            OMNIPOST
          </span>
        </Link>

        <nav className="ml-2 hidden items-center gap-0.5 lg:flex" aria-label="Dashboard">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className="app-nav-link"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Link href="/billing" className="app-credits" aria-label="Credit balance">
            <Spark />
            <span className="font-medium text-[var(--color-fg)]">
              {credits.data?.balance ?? "—"}
            </span>
            <span className="hidden text-[var(--color-fg-muted)] sm:inline">credits</span>
          </Link>

          <div className="relative">
            <button
              type="button"
              className="app-avatar"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Account menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              {user.image ? (
                <img src={user.image} alt="" className="h-full w-full object-cover" />
              ) : (
                initials
              )}
            </button>
            {menuOpen && (
              <>
                <button
                  type="button"
                  aria-hidden="true"
                  tabIndex={-1}
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setMenuOpen(false)}
                />
                <div
                  role="menu"
                  className="app-pop absolute right-0 top-[calc(100%+10px)] z-50 w-60 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-elevated)] p-1.5 shadow-[var(--shadow-card)]"
                >
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-medium text-[var(--color-fg)]">
                      {user.name ?? "Your account"}
                    </p>
                    <p className="truncate text-xs text-[var(--color-fg-muted)]">{user.email}</p>
                  </div>
                  <div className="my-1 h-px bg-[var(--color-border)]" />
                  <Link
                    href="/settings"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--color-fg-secondary)] transition-colors hover:bg-[var(--color-subtle)] hover:text-[var(--color-fg)]"
                  >
                    Settings
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={doSignOut}
                    className="flex w-full items-center rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--color-fg-secondary)] transition-colors hover:bg-[var(--color-subtle)] hover:text-[var(--color-danger)]"
                  >
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] text-[var(--color-fg-secondary)] lg:hidden"
            aria-label="Menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              {mobileOpen ? (
                <path d="m6 6 12 12M18 6 6 18" />
              ) : (
                <path d="M3 6h18M3 12h18M3 18h18" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="app-pop border-t border-[var(--color-border)] bg-[var(--color-base)] px-4 py-3 lg:hidden">
          <nav className="flex flex-col gap-0.5" aria-label="Dashboard">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                onClick={() => setMobileOpen(false)}
                className="rounded-[var(--radius-md)] px-3 py-2.5 text-sm text-[var(--color-fg-secondary)] aria-[current=page]:bg-[var(--color-subtle)] aria-[current=page]:text-[var(--color-fg)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

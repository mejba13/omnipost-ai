"use client";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { SignOutButton } from "@/components/sign-out-button";
import { LogoMark, MenuIcon, CloseIcon } from "@/components/ui";

/*
 * Responsive admin shell. Fixed sidebar on desktop; a slide-in drawer with a
 * scrim on mobile, triggered from a sticky top bar. The drawer auto-closes on
 * route change (no callback prop crosses the client boundary).
 */
export function AdminShell({ email, children }: { email: string; children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => setOpen(false), [pathname]);

  // Lock body scroll while the drawer is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const sidebar = (
    <div className="flex h-full flex-col gap-7 p-5">
      <div className="flex items-center gap-2.5">
        <LogoMark className="h-8 w-8" />
        <div className="flex flex-col">
          <span className="font-mono text-sm font-semibold tracking-[0.18em] text-[var(--color-fg)]">
            OMNIPOST
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--accent)]">
            admin console
          </span>
        </div>
      </div>

      <AdminNav />

      <div className="mt-auto flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[var(--surface-2)] p-3.5">
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--color-fg-muted)]">
            signed in
          </span>
          <span className="truncate text-xs text-[var(--color-fg-secondary)]" title={email}>
            {email}
          </span>
        </div>
        <SignOutButton />
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 border-r border-[var(--hairline)] bg-[color-mix(in_srgb,var(--color-elevated)_70%,transparent)] backdrop-blur-xl lg:block">
        {sidebar}
      </aside>

      {/* Mobile drawer + scrim */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`absolute left-0 top-0 h-full w-[280px] border-r border-[var(--hairline)] bg-[var(--color-elevated)] shadow-2xl transition-transform duration-300 ease-[var(--ease-entrance)] ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {sidebar}
        </aside>
      </div>

      <div className="scroll-area flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--hairline)] bg-[color-mix(in_srgb,var(--bg-page)_72%,transparent)] px-4 backdrop-blur-xl lg:hidden">
          <div className="flex items-center gap-2">
            <LogoMark className="h-7 w-7" />
            <span className="font-mono text-sm font-semibold tracking-[0.16em] text-[var(--color-fg)]">
              OMNIPOST
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="grid size-9 place-items-center rounded-[var(--radius-md)] border border-[var(--hairline)] text-[var(--color-fg-secondary)] transition-colors hover:text-[var(--color-fg)]"
          >
            {open ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}

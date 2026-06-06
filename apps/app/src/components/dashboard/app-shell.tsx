"use client";
import { useState, type ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { ToastProvider } from "./toast";

interface ShellUser {
  name?: string | null;
  email: string;
  image?: string | null;
}

/**
 * Client shell: owns the mobile drawer state and lays out the sidebar + topbar
 * around the page content. The grid (sidebar | main) lives in app-shell.css.
 */
export function AppShell({ user, children }: { user: ShellUser; children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <ToastProvider>
      <div className="app-shell">
        <Sidebar open={drawerOpen} onNavigate={() => setDrawerOpen(false)} />
        {drawerOpen && (
          <button
            type="button"
            aria-label="Close menu"
            className="ds-scrim lg:hidden"
            onClick={() => setDrawerOpen(false)}
          />
        )}

        <div className="ds-main">
          <Topbar user={user} onMenu={() => setDrawerOpen(true)} />
          <main className="flex-1">
            <div className="ds-content">{children}</div>
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
